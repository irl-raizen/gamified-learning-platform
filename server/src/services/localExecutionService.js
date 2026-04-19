// src/services/localExecutionService.js
// Local code execution sandbox for multiple languages without external APIs.
// Uses child_process to safely execute code in isolated environments.
// SECURITY: Only allows specific pre-validated languages

import { spawn } from 'child_process';
import vm from 'vm';
import { logger } from '../utils/logger.js';

const TIMEOUT_MS = 5000;  // 5 second timeout per test
const MAX_OUTPUT = 10000; // Max 10KB output

/**
 * JavaScript execution using VM sandbox (safe, no external process)
 */
const executeJavaScript = (code, testCases) => {
  return testCases.map((tc) => {
    const result = {
      description: tc.description,
      input: tc.input,
      expected: tc.expected,
      received: '',
      passed: false,
      error: null,
      executionTime: 0,
    };

    try {
      const startTime = Date.now();
      const expectedValue = JSON.parse(tc.expected);
      const inputArgs = tc.input ? JSON.parse(tc.input) : [];

      // Extract function name
      const fnNameMatch = code.match(/^(?:function\s+(\w+)|(?:const|let|var)\s+(\w+)\s*=)/m);
      const fnName = fnNameMatch?.[1] || fnNameMatch?.[2];

      if (!fnName) {
        result.error = 'Could not detect function name. Define a named function.';
        return result;
      }

      // Create sandbox
      const sandbox = {
        console: { log: () => {}, error: () => {} },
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

      // Execute
      const argsStr = inputArgs.map(a => JSON.stringify(a)).join(', ');
      const execCode = `${code}\n__result__ = ${fnName}(${argsStr});`;
      const script = new vm.Script(execCode, { timeout: TIMEOUT_MS });
      script.runInContext(sandbox, { timeout: TIMEOUT_MS });

      const received = sandbox.__result__;
      result.received = JSON.stringify(received).slice(0, MAX_OUTPUT);
      result.passed = JSON.stringify(received) === JSON.stringify(expectedValue);
      result.executionTime = Date.now() - startTime;

    } catch (err) {
      if (err.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') {
        result.error = 'Time limit exceeded (5s). Check for infinite loops.';
      } else {
        result.error = err.message.slice(0, 500);
      }
    }

    return result;
  });
};

/**
 * Python execution using child_process
 * Requires: python3 installed on system
 */
const executePython = async (code, testCases) => {
  const results = [];

  for (const tc of testCases) {
    try {
      const result = await runPythonCode(code, tc);
      results.push(result);
    } catch (err) {
      results.push({
        description: tc.description,
        input: tc.input,
        expected: tc.expected,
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
 * Helper: Run Python code in subprocess
 */
const runPythonCode = (code, testCase) => {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    // Build wrapper script that calls function with input and prints result
    const wrapper = `
import json
import sys

${code}

try:
    input_args = json.loads('''${testCase.input || '[]'}''')
    if not isinstance(input_args, list):
        input_args = [input_args]
    
    # Find function name
    import re
    func_match = re.search(r'^(?:def\s+(\w+)|\\s*(\w+)\s*=)', '''${code}''', re.MULTILINE)
    if func_match:
        func_name = func_match.group(1) or func_match.group(2)
        result = eval(f'{func_name}(*input_args)')
        print(json.dumps(result))
    else:
        print(json.dumps("error: function not found"))
except Exception as e:
    print(json.dumps({"error": str(e)}))
`;

    const process = spawn('python3', ['-c', wrapper], {
      timeout: TIMEOUT_MS,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    process.stdout.on('data', (data) => {
      stdout += data.toString().slice(0, MAX_OUTPUT);
    });

    process.stderr.on('data', (data) => {
      stderr += data.toString().slice(0, 500);
    });

    process.on('error', (err) => {
      resolve({
        description: testCase.description,
        input: testCase.input,
        expected: testCase.expected,
        received: '',
        passed: false,
        error: `Execution failed: ${err.message}`,
        executionTime: Date.now() - startTime,
      });
    });

    process.on('close', (code) => {
      try {
        const received = stdout.trim();
        const expected = testCase.expected.trim();
        
        // Try to parse as JSON for comparison
        let receivedVal, expectedVal;
        try {
          receivedVal = JSON.parse(received);
          expectedVal = JSON.parse(expected);
        } catch {
          receivedVal = received;
          expectedVal = expected;
        }

        const passed = JSON.stringify(receivedVal) === JSON.stringify(expectedVal);

        resolve({
          description: testCase.description,
          input: testCase.input,
          expected: testCase.expected,
          received,
          passed,
          error: stderr || (code !== 0 ? `Process exited with code ${code}` : null),
          executionTime: Date.now() - startTime,
        });
      } catch (err) {
        resolve({
          description: testCase.description,
          input: testCase.input,
          expected: testCase.expected,
          received: stdout.slice(0, MAX_OUTPUT),
          passed: false,
          error: err.message,
          executionTime: Date.now() - startTime,
        });
      }
    });
  });
};

/**
 * C++ execution
 * Requires: g++ compiler installed
 */
const executeCpp = async (code, testCases) => {
  logger.warn('C++ execution requires g++ compiler - not fully implemented');
  return testCases.map(tc => ({
    description: tc.description,
    input: tc.input,
    expected: tc.expected,
    received: '',
    passed: false,
    error: 'C++ execution requires compiler setup',
    executionTime: 0,
  }));
};

/**
 * Java execution
 * Requires: Java JDK installed
 */
const executeJava = async (code, testCases) => {
  logger.warn('Java execution requires JDK - not fully implemented');
  return testCases.map(tc => ({
    description: tc.description,
    input: tc.input,
    expected: tc.expected,
    received: '',
    passed: false,
    error: 'Java execution requires JDK setup',
    executionTime: 0,
  }));
};

/**
 * HTML/CSS evaluation (output comparison)
 */
const evaluateHTMLCSS = (code, testCases) => {
  return testCases.map(tc => {
    const passed = code.includes(tc.expected) || 
                   code.replace(/\s+/g, ' ').includes(tc.expected.replace(/\s+/g, ' '));

    return {
      description: tc.description,
      input: tc.input,
      expected: tc.expected,
      received: code.slice(0, MAX_OUTPUT),
      passed,
      error: passed ? null : 'Output does not match expected result',
      executionTime: 0,
    };
  });
};

/**
 * SQL evaluation (placeholder)
 */
const evaluateSQL = (code, testCases) => {
  logger.warn('SQL execution requires database - placeholder only');
  return testCases.map(tc => ({
    description: tc.description,
    input: tc.input,
    expected: tc.expected,
    received: '',
    passed: false,
    error: 'SQL execution requires test database configuration',
    executionTime: 0,
  }));
};

/**
 * Main router: Execute code based on language
 */
export const executeCode = async (code, language, testCases) => {
  logger.info('Local execution started', { language, testCount: testCases.length });

  try {
    switch (language.toLowerCase()) {
      case 'javascript':
      case 'typescript':  // TypeScript can run as JavaScript
        return executeJavaScript(code, testCases);

      case 'python':
        return await executePython(code, testCases);

      case 'cpp':
      case 'c++':
        return await executeCpp(code, testCases);

      case 'java':
        return await executeJava(code, testCases);

      case 'html-css':
      case 'html':
        return evaluateHTMLCSS(code, testCases);

      case 'sql':
        return evaluateSQL(code, testCases);

      // Unsupported languages
      default:
        return testCases.map(tc => ({
          description: tc.description,
          input: tc.input,
          expected: tc.expected,
          received: '',
          passed: false,
          error: `Local execution not supported for ${language}. Please use Judge0 API.`,
          executionTime: 0,
        }));
    }
  } catch (err) {
    logger.error('Local execution error', { language, error: err.message });
    return testCases.map(tc => ({
      description: tc.description,
      input: tc.input,
      expected: tc.expected,
      received: '',
      passed: false,
      error: err.message,
      executionTime: 0,
    }));
  }
};

/**
 * Check if language is supported locally
 */
export const isLanguageSupportedLocally = (language) => {
  const supported = ['javascript', 'typescript', 'python', 'html-css', 'html'];
  return supported.includes(language.toLowerCase());
};

/**
 * Get supported languages
 */
export const getSupportedLanguages = () => {
  return {
    javascript: { name: 'JavaScript', supportsLocal: true },
    python:     { name: 'Python 3', supportsLocal: true },
    typescript: { name: 'TypeScript', supportsLocal: true },
    cpp:        { name: 'C++', supportsLocal: false, note: 'Requires g++ compiler' },
    java:       { name: 'Java', supportsLocal: false, note: 'Requires JDK' },
    c:          { name: 'C', supportsLocal: false, note: 'Requires GCC' },
    csharp:     { name: 'C#', supportsLocal: false, note: 'Requires .NET' },
    php:        { name: 'PHP', supportsLocal: false, note: 'Requires PHP CLI' },
    go:         { name: 'Go', supportsLocal: false, note: 'Requires Go compiler' },
    rust:       { name: 'Rust', supportsLocal: false, note: 'Requires Rust toolchain' },
    'html-css': { name: 'HTML/CSS', supportsLocal: true },
    sql:        { name: 'SQL', supportsLocal: false, note: 'Requires database' },
  };
};
