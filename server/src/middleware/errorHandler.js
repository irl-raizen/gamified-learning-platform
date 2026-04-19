// src/middleware/errorHandler.js
// Global error handler — must be the LAST middleware registered in app.js.
// Catches anything passed to next(err) from controllers and middleware.

import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

/**
 * Standardized error response format.
 */
const sendError = (res, statusCode, error) => {
  res.status(statusCode).json({
    success: false,
    error: typeof error === 'string' ? error : error.message,
  });
};

export const errorHandler = (err, req, res, next) => {
  // Mongoose duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, 409, `An account with that ${field} already exists.`);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return sendError(res, 422, messages.join('. '));
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 401, 'Invalid or expired token');
  }

  // Log unexpected errors with full stack in development
  logger.error('Unhandled server error', {
    error:  err.message,
    path:   req.path,
    method: req.method,
    stack:  env.IS_DEV ? err.stack : undefined,
  });

  // Never leak stack traces to the client in production
  const errorMsg = env.IS_PROD ? 'Internal server error.' : err.message;
  sendError(res, err.statusCode || 500, errorMsg);
};