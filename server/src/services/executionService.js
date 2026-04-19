// src/services/executionService.js
// Handles code execution via Judge0 API OR local sandbox (offline mode).
// Falls back to local execution if Judge0 API key is not configured.

import axios from 'axios';
import { logger } from '../utils/logger.js';
import * as localExecution from './localExecutionService.js';

// Function to get Judge0 config (reads env at runtime, not module load time)
const getJudge0Config = () => {
  return {
    apiUrl:  process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com',
    apiKey:  process.env.JUDGE0_API_KEY || '',
    host:    process.env.JUDGE0_HOST || 'judge0-ce.p.rapidapi.com',
  };
};

// Helper function to check if we should use local execution (reads env at call time)
const shouldUseLocalExecution = () => {
  const config = getJudge0Config();
  return !config.apiKey || config.apiKey === '';
};

// Lazy-init flag to log once
let loggedExecutionMode = false;

// Log execution mode once on first function call
const ensureExecutionModeLogged = () => {
  if (!loggedExecutionMode) {
    const useLocal = shouldUseLocalExecution();
    logger.info('Execution Service Initialized', {
      mode: useLocal ? 'LOCAL (Offline)' : 'JUDGE0 (Cloud)',
      message: useLocal 
        ? 'Using local sandbox execution. Add JUDGE0_API_KEY to .env for cloud execution.'
        : 'Using Judge0 cloud API for code execution.',
    });
    loggedExecutionMode = true;
  }
};

/**
 * Language ID mapping for Judge0
 * Reference: https://rapidapi.com/judge0-official/api/judge0-ce
 */
const LANGUAGE_ID_MAP = {
  javascript: 63,      // Node.js
  python:     71,      // Python 3
  cpp:        54,      // C++ (GCC 9.2.0)
  java:       62,      // Java (OpenJDK 13.0.1)
  c:          50,      // C (GCC 9.2.0)
  csharp:     51,      // C# (Mono 6.12.0)
  typescript: 74,      // TypeScript
  php:        68,      // PHP (7.4.1)
  go:         60,      // Go (1.13.5)
  rust:       73,      // Rust (1.40.0)
  swift:      83,      // Swift (5.2.3)
  kotlin:     78,      // Kotlin (1.3.71)
  ruby:       72,      // Ruby (2.7.0)
  sql:        82,      // SQL (SQLite 3.27.2)
  r:          80,      // R (4.0.0)
};

/**
 * Create axios instance with Judge0 headers
 */
const createJudgeClient = () => {
  const config = getJudge0Config();
  return axios.create({
    baseURL: config.apiUrl,
    headers: {
      'X-RapidAPI-Key': config.apiKey,
      'X-RapidAPI-Host': config.host,
      'Content-Type': 'application/json',
    },
  });
};

/**
 * Submit code to Judge0 for execution
 * @param {string} code - User's source code
 * @param {string} language - Programming language (e.g., 'javascript', 'python')
 * @param {string} input - Test input (stdin)
 * @param {number} timeLimit - Time limit in seconds (default: 5)
 * @returns {Object} Execution result with status, output, stderr
 */
export const executeCode = async (code, language, input = '', timeLimit = 5) => {
  try {
    const languageId = LANGUAGE_ID_MAP[language];
    
    if (!languageId) {
      const err = new Error(`Unsupported language: ${language}`);
      err.statusCode = 400;
      throw err;
    }

    const client = createJudgeClient();

    // Submit code for execution
    const response = await client.post('/submissions?wait=true', {
      language_id: languageId,
      source_code: code,
      stdin: input,
      cpu_time_limit: timeLimit,
      memory_limit: 128000,  // 128 MB
    });

    const { status, stdout, stderr, compile_output, time, memory } = response.data;

    logger.info('Judge0 Execution Result', {
      language,
      statusId: status?.id,
      statusDescription: status?.description,
      timeMs: Math.round((time || 0) * 1000),
      memoryKB: memory || 0,
    });

    return {
      statusId: status?.id,
      statusDescription: status?.description,
      output: stdout || '',
      stderr: stderr || '',
      compileOutput: compile_output || '',
      executionTime: time || 0,
      memoryUsed: memory || 0,
      success: [3, 4].includes(status?.id), // Status 3 = Accepted, 4 = Wrong Answer
    };

  } catch (err) {
    logger.error('Judge0 Execution Error', { language, error: err.message });
    throw err;
  }
};

/**
 * Evaluate code against multiple test cases
 * Uses Judge0 if API key is available, otherwise falls back to local execution
 * @param {string} code - User's source code
 * @param {string} language - Programming language
 * @param {Array} testCases - Array of { input, expected, description }
 * @returns {Array} Test results with pass/fail for each case
 */
export const evaluateCodeAgainstTestCases = async (code, language, testCases) => {
  // Ensure execution mode is logged once
  ensureExecutionModeLogged();
  
  // Check at runtime if Judge0 is configured
  if (shouldUseLocalExecution()) {
    return await localExecution.executeCode(code, language, testCases);
  }

  // Otherwise use Judge0 cloud API
  const results = [];

  for (const testCase of testCases) {
    try {
      const execution = await executeCode(code, language, testCase.input || '', 5);

      // Compare output with expected result
      const received = execution.output.trim();
      const expected = testCase.expected.trim();
      const passed = received === expected;

      results.push({
        description: testCase.description,
        input: testCase.input,
        expected: testCase.expected,
        received,
        passed,
        error: execution.stderr || execution.compileOutput || null,
        executionTime: execution.executionTime,
      });

      // Add small delay between test cases to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));

    } catch (err) {
      results.push({
        description: testCase.description,
        input: testCase.input,
        expected: testCase.expected,
        received: '',
        passed: false,
        error: err.message,
        executionTime: 0,
      });
    }
  }

  return results;
};

/**
 * Check if language is supported
 * @param {string} language - Language identifier
 * @returns {boolean}
 */
export const isLanguageSupported = (language) => {
  return language in LANGUAGE_ID_MAP;
};

/**
 * Get all supported languages with their IDs
 * @returns {Object} Map of language names to Judge0 IDs
 */
export const getSupportedLanguages = () => {
  return { ...LANGUAGE_ID_MAP };
};

/**
 * Special handling for HTML/CSS challenges (output comparison)
 * @param {string} html - User's HTML code
 * @param {string} expectedOutput - Expected rendered output
 * @returns {Object} Comparison result
 */
export const evaluateHTMLChallenge = (html, expectedOutput) => {
  try {
    // For HTML/CSS, we compare the actual code or use browser-based evaluation
    // This is a simplified version — in production, use Puppeteer or Selenium
    
    const codeMatch = html.includes(expectedOutput) || 
                      html.replace(/\s+/g, ' ').includes(expectedOutput.replace(/\s+/g, ' '));

    return {
      passed: codeMatch,
      output: html,
      expected: expectedOutput,
      error: codeMatch ? null : 'Output does not match expected result',
    };
  } catch (err) {
    return {
      passed: false,
      output: '',
      expected: expectedOutput,
      error: err.message,
    };
  }
};

/**
 * Execute SQL query against test database
 * @param {string} sql - SQL query
 * @param {Array} testCases - Array of { input (table data), expected (query result) }
 * @returns {Array} Query execution results
 */
export const evaluateSQLChallenge = async (sql, testCases) => {
  // This would require a test database setup
  // For now, return a placeholder
  logger.warn('SQL execution not yet implemented — requires test database setup');
  
  return testCases.map(tc => ({
    description: tc.description || 'SQL Test',
    input: tc.input,
    expected: tc.expected,
    received: '',
    passed: false,
    error: 'SQL execution requires database setup',
  }));
};

/**
 * Route code to appropriate executor based on execution type
 * @param {string} code - User's source code
 * @param {string} language - Programming language
 * @param {Array} testCases - Test cases
 * @param {string} executionType - How to execute: 'judge0', 'html-css', 'sql', 'custom'
 * @returns {Array} Execution results
 */
export const executeByType = async (code, language, testCases, executionType = 'judge0') => {
  switch (executionType) {
    case 'html-css':
      // For HTML/CSS, always use local evaluation
      return testCases.map(tc => evaluateHTMLChallenge(code, tc.expected));

    case 'sql':
      // SQL execution not fully implemented
      return await evaluateSQLChallenge(code, testCases);

    case 'judge0':
    case 'custom':
    default:
      // Use appropriate executor (Judge0 or local)
      return await evaluateCodeAgainstTestCases(code, language, testCases);
  }
};
