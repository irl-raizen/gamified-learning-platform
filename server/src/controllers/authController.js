// src/controllers/authController.js
// Thin layer between HTTP and authService.
// Parses the request, calls the service, sends the response.
// No business logic here — that belongs in services.

import * as authService from '../services/authService.js';
import { logger } from '../utils/logger.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const result = await authService.registerUser({ name, email, password });

    res.status(201).json({
      message: 'Account created successfully.',
      token:   result.token,
      user:    result.user,
    });
  } catch (err) {
    next(err); // forwarded to errorHandler
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser({ email, password });

    res.status(200).json({
      message: 'Login successful.',
      token:   result.token,
      user:    result.user,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me — requires protect middleware
export const getMe = async (req, res, next) => {
  try {
    // req.user is set by authMiddleware — { userId, name, email }
    const user = await authService.getUserProfile(req.user.userId);

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};