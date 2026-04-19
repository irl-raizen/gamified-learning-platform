// src/middleware/requestLogger.js
// Logs every incoming HTTP request with method, path, status, and duration.
// Attaches to app before routes so it captures all traffic.

import { logger } from '../utils/logger.js';

export const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Log after response is sent so status code is available
  res.on('finish', () => {
    const duration = Date.now() - start;

    const level = res.statusCode >= 500 ? 'error'
                : res.statusCode >= 400 ? 'warn'
                : 'info';

    logger[level](`${req.method} ${req.path}`, {
      status:   res.statusCode,
      duration: `${duration}ms`,
      ip:       req.ip,
    });
  });

  next();
};