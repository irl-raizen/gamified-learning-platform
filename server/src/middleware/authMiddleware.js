// src/middleware/authMiddleware.js
// Protects REST routes — verifies JWT from Authorization header.
// Attaches decoded payload to req.user.
// Usage: router.get('/protected', protect, controller)

import { verifyToken } from '../utils/jwt.js';
import { logger } from '../utils/logger.js';

export const protect = (req, res, next) => {
  try {
    // Expect: "Authorization: Bearer <token>"
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided. Access denied.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    req.user = decoded; // { userId, name, email, iat, exp }
    next();

  } catch (err) {
    // TokenExpiredError or JsonWebTokenError
    logger.warn('Auth middleware rejected request', {
      error:  err.message,
      path:   req.path,
      method: req.method,
    });

    const message = err.name === 'TokenExpiredError'
      ? 'Token expired. Please log in again.'
      : 'Invalid token. Access denied.';

    return res.status(401).json({ error: message });
  }
};