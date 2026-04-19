// src/utils/logger.js
// Structured logger — winston.
// Development: colorized, human-readable.
// Production:  JSON (ready for Datadog / CloudWatch / Loki).
//
// Usage:
//   import { logger } from '../utils/logger.js'
//   logger.info('User registered', { userId })
//   logger.warn('Login failed', { email })
//   logger.error('Unexpected error', { error: err.message })

import winston from 'winston';

const { combine, timestamp, json, colorize, printf, errors } = winston.format;

const IS_PROD = process.env.NODE_ENV === 'production';

// Pretty format for local development
const devFormat = printf(({ level, message, timestamp, stack, ...meta }) => {
  const metaStr = Object.keys(meta).length
    ? `\n${JSON.stringify(meta, null, 2)}`
    : '';
  const stackStr = stack ? `\n${stack}` : '';
  return `${timestamp} [${level}] ${message}${metaStr}${stackStr}`;
});

export const logger = winston.createLogger({
  level: IS_PROD ? 'info' : 'debug',

  // errors() extracts the stack trace from Error objects
  format: combine(errors({ stack: true }), timestamp({ format: 'HH:mm:ss' })),

  transports: [
    IS_PROD
      ? new winston.transports.Console({ format: json() })
      : new winston.transports.Console({
          format: combine(colorize(), devFormat),
        }),
  ],

  // Prevent Winston from throwing on unhandled promise rejections
  exitOnError: false,
});