// src/services/challengeService.js
// Fetches challenges and evaluates code submissions.
// Code execution is routed to appropriate executor (Judge0, custom VM, HTML/CSS, SQL).

import vm from 'vm';
import { Challenge } from '../models/Challenge.js';
import { Submission } from '../models/Submission.js';
import { logger } from '../utils/logger.js';
import { awardXP } from './xpService.js';
import * as executionService from './executionService.js';

// ── Fetch all active challenges (public view) ─────────────────

export const getAllChallenges = async (filters = {}) => {
  const query = { isActive: true };
  if (filters.difficulty) query.difficulty = filters.difficulty;
  if (filters.category)   query.category   = filters.category;

  const challenges = await Challenge.find(query).sort({ difficulty: 1, createdAt: 1 });

  return challenges.map(c => c.toPublicJSON());
};

// ── Fetch single challenge by ID (public view) ────────────────

export const getChallengeById = async (id, language = 'javascript') => {
  const challenge = await Challenge.findById(id);
  if (!challenge || !challenge.isActive) {
    const err = new Error('Challenge not found.');
    err.statusCode = 404;
    throw err;
  }

  // Validate language is supported
  if (!challenge.supportedLanguages.includes(language)) {
    const err = new Error(`Language '${language}' is not supported for this challenge.`);
    err.statusCode = 400;
    throw err;
  }

  // Increment attempt counter (non-blocking)
  Challenge.findByIdAndUpdate(id, { $inc: { attemptCount: 1 } }).exec();

  return challenge.toPublicJSON(language);  // NEW: Pass language to toPublicJSON
};

// ── Code evaluation engine ────────────────────────────────────

/**
 * Safely evaluates user-submitted JavaScript code against test cases.
 *
 * Strategy:
 *  1. Create a restricted VM context (no access to process, require, fs, etc.)
 *  2. Run the user's code inside the VM to define their function
 *  3. Call the function with each test case's input
 *  4. Compare output to expected value using deep equality
 *
 * Security note: vm.Script is NOT a full sandbox for untrusted code.
 * For production at scale, replace with an isolated container (e.g. Docker,
 * AWS Lambda, or a service like Judge0). This is safe enough for this platform.
 *
 * @param {string} code         - User submitted code
 * @param {Array}  testCases    - Challenge test cases
 * @returns {Array} testResults - Per-test outcome objects
 */
export const evaluateCode = (code, testCases) => {
  const TIMEOUT_MS = 2000; // 2s max execution per test case

  return testCases.map((tc) => {
    const result = {
      description: tc.description,
      input:       tc.input,
      expected:    tc.expected,
      received:    null,
      passed:      false,
      error:       null,
    };

    try {
      // Parse expected value for comparison
      const expectedValue = JSON.parse(tc.expected);

      // Build a sandboxed context — nothing from Node.js is exposed
      const sandbox = {
        console: { log: () => {}, error: () => {} }, // silence logs
        JSON,
        Math,
        Array,
        Object,
        String,
        Number,
        Boolean,
        undefined,
        NaN,
        Infinity,
        __result__: undefined,
      };
      vm.createContext(sandbox);

      // Parse input args
      const inputArgs = tc.input ? JSON.parse(tc.input) : [];

      // Combine user code + a call that captures the return value
      const argsStr  = inputArgs.map(a => JSON.stringify(a)).join(', ');
      const fullCode = `
        ${code}
        __result__ = (function() {
          // Extract the last defined function name from user code
          const fn = (function() {
            ${code}
            // Return whatever the last defined function is
          });
          return eval((${JSON.stringify(code)}).match(/^(?:function|const|let|var)\\s+(\\w+)/m)?.[1] + '(${argsStr})');
        })();
      `;

      // Simpler and more reliable: directly call by extracting function name
      const fnNameMatch = code.match(/^(?:function\s+(\w+)|(?:const|let|var)\s+(\w+)\s*=)/m);
      const fnName      = fnNameMatch?.[1] || fnNameMatch?.[2];

      if (!fnName) {
        result.error = 'Could not detect function name. Make sure you define a named function.';
        return result;
      }

      const execCode = `${code}\n__result__ = ${fnName}(${argsStr});`;
      const script   = new vm.Script(execCode, { timeout: TIMEOUT_MS });
      script.runInContext(sandbox, { timeout: TIMEOUT_MS });

      const received = sandbox.__result__;
      result.received = JSON.stringify(received);

      // Deep equality check
      result.passed = JSON.stringify(received) === JSON.stringify(expectedValue);

    } catch (err) {
      result.error = err.message.slice(0, 200); // cap error length

      if (err.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') {
        result.error = 'Time limit exceeded (2s). Check for infinite loops.';
      }
    }

    return result;
  });
};

// ── Submit a challenge solution ───────────────────────────────

export const submitChallenge = async ({ 
  challengeId, 
  userId, 
  code, 
  language = 'javascript',  // NEW: Language parameter
  timeTaken = 0, 
  matchId = null 
}) => {
  const challenge = await Challenge.findById(challengeId);
  if (!challenge || !challenge.isActive) {
    const err = new Error('Challenge not found.');
    err.statusCode = 404;
    throw err;
  }

  // Validate language is supported by this challenge
  if (!challenge.supportedLanguages.includes(language)) {
    const err = new Error(`Language '${language}' is not supported for this challenge.`);
    err.statusCode = 400;
    throw err;
  }

  logger.info('Evaluating submission', { 
    userId, 
    challengeId, 
    language,  // NEW: Log language
    timeTaken,
    executionType: challenge.executionType,
  });

  let testResults = [];

  try {
    // Route to appropriate executor based on execution type
    switch (challenge.executionType) {
      case 'judge0':
        // Use Judge0 API for multi-language support
        testResults = await executionService.evaluateCodeAgainstTestCases(
          code,
          language,
          challenge.testCases
        );
        break;

      case 'html-css':
        // HTML/CSS challenges use output comparison
        testResults = challenge.testCases.map(tc => 
          executionService.evaluateHTMLChallenge(code, tc.expected)
        );
        break;

      case 'sql':
        // SQL challenges require test database
        testResults = await executionService.evaluateSQLChallenge(code, challenge.testCases);
        break;

      case 'custom':
      default:
        // Fallback to local VM evaluation (JavaScript only)
        if (language === 'javascript') {
          testResults = evaluateCode(code, challenge.testCases);
        } else {
          // If custom type but non-JS language, use Judge0
          testResults = await executionService.evaluateCodeAgainstTestCases(
            code,
            language,
            challenge.testCases
          );
        }
    }

  } catch (err) {
    logger.error('Execution Service Error', { 
      userId, 
      challengeId, 
      language, 
      error: err.message 
    });
    
    // Return error result
    return {
      passed: false,
      passedCount: 0,
      totalCount: challenge.testCases.length,
      xpAwarded: 0,
      testResults: challenge.testCases.map(tc => ({
        description: tc.description,
        passed: false,
        error: err.message,
      })),
      submissionId: null,
    };
  }

  const passedCount  = testResults.filter(t => t.passed).length;
  const totalCount   = testResults.length;
  const allPassed    = passedCount === totalCount;

  // Award XP only if all tests pass
  let xpAwarded = 0;
  if (allPassed) {
    xpAwarded = await awardXP(userId, challenge.xpReward, 'solo_solve');
    await Challenge.findByIdAndUpdate(challengeId, { $inc: { solvedCount: 1 } });
  }

  // Persist submission record
  const submission = await Submission.create({
    userId,
    challengeId,
    matchId,
    code,
    language,  // NEW: Store submission language
    passed:      allPassed,
    passedCount,
    totalCount,
    xpAwarded,
    timeTaken,
    testResults,
    mode: matchId ? 'multiplayer' : 'solo',
  });

  logger.info('Submission recorded', {
    userId,
    challengeId,
    language,  // NEW
    passed:    allPassed,
    passedCount,
    totalCount,
    xpAwarded,
  });

  return {
    passed:      allPassed,
    passedCount,
    totalCount,
    xpAwarded,
    testResults,
    submissionId: submission._id,
  };
};