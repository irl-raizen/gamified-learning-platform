// src/utils/jwt.js
// Thin wrappers around jsonwebtoken.
// All JWT logic is centralised here — nothing else calls jsonwebtoken directly.

import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Signs a JWT for the given user.
 * Payload is intentionally minimal — only what socket/auth middleware needs.
 *
 * @param  {{ userId: string, name: string, email: string }} payload
 * @returns {string} signed JWT
 */
export const signToken = ({ userId, name, email }) => {
  return jwt.sign(
    { userId, name, email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
};

/**
 * Verifies a JWT and returns the decoded payload.
 * Throws JsonWebTokenError or TokenExpiredError on failure.
 *
 * @param  {string} token
 * @returns {{ userId: string, name: string, email: string, iat: number, exp: number }}
 */
export const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};