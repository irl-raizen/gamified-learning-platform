// src/routes/index.js

import authRoutes      from './authRoutes.js';
import challengeRoutes from './challengeRoutes.js';
import leaderboardRoutes from './leaderboardRoutes.js';
import { authLimiter, apiLimiter } from '../middleware/rateLimiter.js';

export const registerRoutes = (app) => {
  app.get('/api/health', (_, res) =>
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() })
  );

  app.use('/api/auth',       authLimiter, authRoutes);
  app.use('/api/challenges', apiLimiter,  challengeRoutes);
  app.use('/api/leaderboard', apiLimiter, leaderboardRoutes);

  // Future:
  // app.use('/api/users',       apiLimiter, userRoutes);
};