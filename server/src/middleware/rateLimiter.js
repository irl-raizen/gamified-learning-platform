// src/middleware/rateLimiter.js
// Two limiters: strict for auth endpoints, relaxed for general API.
// Applied in routes/index.js — not globally — to avoid throttling health checks.

import rateLimit from 'express-rate-limit';

const buildLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    message:        { error: message },
    standardHeaders: true,   // RateLimit-* headers in response
    legacyHeaders:   false,  // suppress X-RateLimit-* headers
  });

// Strict — auth endpoints only (login brute-force protection)
export const authLimiter = buildLimiter(
  15 * 60 * 1000,  // 15 minute window
  20,              // max 20 attempts
  'Too many auth attempts. Please try again in 15 minutes.'
);

// Relaxed — all other API routes
export const apiLimiter = buildLimiter(
  60 * 1000,  // 1 minute window
  100,        // max 100 requests
  'Too many requests. Please slow down.'
);