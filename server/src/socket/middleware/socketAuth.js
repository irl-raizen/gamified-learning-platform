

import { verifyToken } from '../../utils/jwt.js';
import { logger } from '../../utils/logger.js';

/**
 * Socket.IO middleware — runs before every connection is accepted.
 * Rejects the handshake if the JWT is missing, malformed, or expired.
 * Attaches decoded user payload to socket.user for downstream handlers.
 *
 * Client must send token in handshake:
 *   const socket = io(SERVER_URL, { auth: { token: '<jwt>' } })
 */
export const socketAuth = (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      logger.warn('Socket handshake rejected — no token', {
        socketId: socket.id,
        ip: socket.handshake.address,
      });
      return next(new Error('AUTH_MISSING'));
    }

    const decoded = verifyToken(token);   // throws if invalid / expired
    socket.user = decoded;                // { userId, name, email }

    logger.info('Socket authenticated', {
      socketId: socket.id,
      userId: decoded.userId,
    });

    next();
  } catch (err) {
    logger.warn('Socket handshake rejected — invalid token', {
      socketId: socket.id,
      error: err.message,
    });
    next(new Error('AUTH_INVALID'));
  }
};