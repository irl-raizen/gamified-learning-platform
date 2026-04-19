// src/controllers/leaderboardController.js
// Leaderboard endpoints with advanced filtering, time periods, and comparisons.

import {
  getTopPlayers,
  getUserRank,
  getPlayerStats,
  getLeaderboardPage,
  getStreakLeaderboard,
  getWinRateLeaderboard,
  compareUsers,
  getWeeklyLeaderboard,
} from '../services/leaderboardService.js';
import { getUserAchievements } from '../services/achievementService.js';
import { logger } from '../utils/logger.js';

/**
 * GET /api/leaderboard?page=1&limit=50
 * Get paginated leaderboard by total XP.
 */
export const getLeaderboard = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;

    const result = await getLeaderboardPage(page, limit);
    res.status(200).json(result);
  } catch (err) {
    logger.error('Leaderboard fetch failed', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
};

/**
 * GET /api/leaderboard/streaks
 * Get leaderboard sorted by current win streak.
 */
export const getStreakBoard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const players = await getStreakLeaderboard(limit);

    res.status(200).json({
      players,
      boardType: 'streaks',
    });
  } catch (err) {
    logger.error('Streak leaderboard fetch failed', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch streak leaderboard' });
  }
};

/**
 * GET /api/leaderboard/win-rate
 * Get leaderboard sorted by win percentage.
 */
export const getWinRateBoard = async (req, res) => {
  try {
    const minMatches = parseInt(req.query.minMatches) || 5;
    const limit = parseInt(req.query.limit) || 50;

    const players = await getWinRateLeaderboard(minMatches, limit);

    res.status(200).json({
      players,
      boardType: 'winRate',
      minMatches,
    });
  } catch (err) {
    logger.error('Win rate leaderboard fetch failed', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch win rate leaderboard' });
  }
};

/**
 * GET /api/leaderboard/weekly
 * Get leaderboard for the past 7 days.
 */
export const getWeeklyBoard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const players = await getWeeklyLeaderboard(limit);

    res.status(200).json({
      players,
      boardType: 'weekly',
      period: '7days',
    });
  } catch (err) {
    logger.error('Weekly leaderboard fetch failed', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch weekly leaderboard' });
  }
};

/**
 * GET /api/leaderboard/me
 * Get current user's rank and nearby players.
 */
export const getMyRank = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await getUserRank(userId);

    if (!result) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json(result);
  } catch (err) {
    logger.error('My rank fetch failed', { userId: req.user.id, error: err.message });
    res.status(500).json({ error: 'Failed to fetch rank' });
  }
};

/**
 * GET /api/leaderboard/stats/:userId
 * Get detailed stats for a specific player.
 */
export const getPlayerProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = await getPlayerStats(userId);
    const achievements = await getUserAchievements(userId);

    if (!stats) {
      return res.status(404).json({ error: 'Player not found' });
    }

    res.status(200).json({
      ...stats,
      achievements,
    });
  } catch (err) {
    logger.error('Player profile fetch failed', { userId: req.params.userId, error: err.message });
    res.status(500).json({ error: 'Failed to fetch player profile' });
  }
};

/**
 * GET /api/leaderboard/compare/:userId1/:userId2
 * Compare two players' stats.
 */
export const comparePlayerStats = async (req, res) => {
  try {
    const { userId1, userId2 } = req.params;
    const comparison = await compareUsers(userId1, userId2);

    if (!comparison) {
      return res.status(404).json({ error: 'One or both players not found' });
    }

    res.status(200).json(comparison);
  } catch (err) {
    logger.error('Player comparison failed', { error: err.message });
    res.status(500).json({ error: 'Failed to compare players' });
  }
};

/**
 * GET /api/leaderboard/top
 * Get top N players (default 100).
 */
export const getTopPlayersEndpoint = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const players = await getTopPlayers(limit);

    res.status(200).json({
      players,
      count: players.length,
    });
  } catch (err) {
    logger.error('Top players fetch failed', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch top players' });
  }
};
