// src/services/authService.js
// All auth business logic lives here.
// Controllers call these functions — they never touch bcrypt or the User model directly.

import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../utils/jwt.js';
import { logger } from '../utils/logger.js';
import { GAME } from '../shared/constants/gameConstants.js';

/**
 * Registers a new user.
 * - Hashes password with bcrypt
 * - Persists User document
 * - Returns signed JWT + public profile
 *
 * @throws {Error} with statusCode 409 if email is already taken
 */
export const registerUser = async ({ name, email, password }) => {
  // Check for existing account before hashing (cheap exit)
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('An account with that email already exists.');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, GAME.SALT_ROUNDS);

  const user = await User.create({ name, email, passwordHash });

  logger.info('New user registered', { userId: user._id, email });

  const token = signToken({ userId: user._id, name: user.name, email: user.email });

  return { token, user: user.toPublicJSON() };
};

/**
 * Authenticates an existing user.
 * - Validates email exists
 * - Compares password with stored hash
 * - Returns signed JWT + public profile
 *
 * @throws {Error} with statusCode 401 on invalid credentials
 */
export const loginUser = async ({ email, password }) => {
  // Explicitly select passwordHash — it's excluded by default (select: false)
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    logger.warn('Login attempt — email not found', { email });
    // Use the same error message to prevent email enumeration
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    logger.warn('Login attempt — incorrect password', { userId: user._id });
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  logger.info('User logged in', { userId: user._id });

  const token = signToken({ userId: user._id, name: user.name, email: user.email });

  return { token, user: user.toPublicJSON() };
};

/**
 * Returns a user's public profile by ID.
 * Used by the /me endpoint after JWT is verified by authMiddleware.
 *
 * @throws {Error} with statusCode 404 if user not found
 */
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  return user.toPublicJSON();
};