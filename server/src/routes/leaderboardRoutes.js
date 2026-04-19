// src/routes/leaderboardRoutes.js
// Leaderboard API endpoints with advanced features.

import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getLeaderboard,
  getStreakBoard,
  getWinRateBoard,
  getWeeklyBoard,
  getMyRank,
  getPlayerProfile,
  comparePlayerStats,
  getTopPlayersEndpoint,
} from '../controllers/leaderboardController.js';

const router = express.Router();

// Public leaderboards
router.get('/', getLeaderboard);                           // GET /api/leaderboard?page=1&limit=50
router.get('/top', getTopPlayersEndpoint);                 // GET /api/leaderboard/top?limit=100
router.get('/streaks', getStreakBoard);                    // GET /api/leaderboard/streaks?limit=50
router.get('/win-rate', getWinRateBoard);                  // GET /api/leaderboard/win-rate?limit=50
router.get('/weekly', getWeeklyBoard);                     // GET /api/leaderboard/weekly?limit=50

// Protected endpoints (require auth)
router.get('/me', protect, getMyRank);                     // GET /api/leaderboard/me
router.get('/stats/:userId', getPlayerProfile);            // GET /api/leaderboard/stats/:userId
router.get('/compare/:userId1/:userId2', comparePlayerStats); // GET /api/leaderboard/compare/:userId1/:userId2

export default router;
