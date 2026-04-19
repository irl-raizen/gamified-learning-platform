// src/services/leaderboardService.js
// Queries and ranks users for leaderboard display.

import { User } from '../models/User.js';
import { Match } from '../models/Match.js';
import { logger } from '../utils/logger.js';

/**
 * Get top players sorted by XP.
 * @param {Number} limit - Number of players to return (default 100)
 * @returns {Array} - Top players with rank
 */
export const getTopPlayers = async (limit = 100) => {
  try {
    const players = await User.find()
      .select('name email xp level stats -passwordHash')
      .sort({ xp: -1 })
      .limit(limit)
      .lean();

    return players.map((player, index) => ({
      rank: index + 1,
      ...player,
    }));
  } catch (err) {
    logger.error('Failed to fetch top players', { error: err.message });
    throw err;
  }
};

/**
 * Get a user's rank and nearby players (top 50, bottom 50).
 * @param {String} userId - User ID
 * @returns {Object} - { userRank, user, nearby: [players around them] }
 */
export const getUserRank = async (userId) => {
  try {
    // Get user's XP
    const user = await User.findById(userId).select('name email xp level stats -passwordHash').lean();
    if (!user) return null;

    // Count how many users have more XP
    const rank = (await User.countDocuments({ xp: { $gt: user.xp } })) + 1;

    // Get players above and below (±25 players)
    const nearby = await User.find()
      .select('name email xp level -passwordHash')
      .sort({ xp: -1 })
      .skip(Math.max(0, rank - 26))
      .limit(51)
      .lean();

    const nearbyWithRank = nearby.map((player, idx) => ({
      rank: rank - 26 + idx,
      ...player,
    }));

    return {
      rank,
      user: {
        ...user,
        rank,
      },
      nearby: nearbyWithRank,
    };
  } catch (err) {
    logger.error('Failed to get user rank', { userId, error: err.message });
    throw err;
  }
};

/**
 * Get detailed stats for a player.
 * @param {String} userId - User ID
 * @returns {Object} - User profile with match history and stats
 */
export const getPlayerStats = async (userId) => {
  try {
    const user = await User.findById(userId).select('-passwordHash').lean();
    if (!user) return null;

    // Get recent matches
    const matches = await Match.find({
      'players.userId': userId,
      status: 'finished',
    })
      .select('createdAt players challenge* status winner*')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Calculate win rate
    const totalMatches = user.stats.matchesPlayed || 0;
    const winRate = totalMatches > 0 ? ((user.stats.matchesWon || 0) / totalMatches * 100).toFixed(1) : 0;

    // Get rank
    const rank = (await User.countDocuments({ xp: { $gt: user.xp } })) + 1;

    return {
      ...user,
      rank,
      winRate: parseFloat(winRate),
      recentMatches: matches.map(m => ({
        id: m._id,
        date: m.createdAt,
        opponent: m.players.find(p => p.userId.toString() !== userId.toString())?.username,
        won: m.winnerId?.toString() === userId.toString(),
        challenge: m.challengeTitle,
      })),
    };
  } catch (err) {
    logger.error('Failed to get player stats', { userId, error: err.message });
    throw err;
  }
};

/**
 * Get leaderboard with pagination.
 * @param {Number} page - Page number (1-indexed)
 * @param {Number} pageSize - Players per page (default 50)
 * @returns {Object} - { players, page, totalPages, total }
 */
export const getLeaderboardPage = async (page = 1, pageSize = 50) => {
  try {
    const skip = (Math.max(1, page) - 1) * pageSize;

    const total = await User.countDocuments();
    const players = await User.find()
      .select('name email xp level stats -passwordHash')
      .sort({ xp: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean();

    const totalPages = Math.ceil(total / pageSize);

    return {
      players: players.map((player, idx) => ({
        rank: skip + idx + 1,
        ...player,
      })),
      page,
      totalPages,
      total,
    };
  } catch (err) {
    logger.error('Failed to fetch leaderboard page', { page, error: err.message });
    throw err;
  }
};

/**
 * Get win streak leaderboard.
 * @param {Number} limit - Number of players to return (default 50)
 * @returns {Array} - Top players by current streak
 */
export const getStreakLeaderboard = async (limit = 50) => {
  try {
    const players = await User.find()
      .select('name email level streaks stats xp -passwordHash')
      .sort({ 'streaks.current': -1, xp: -1 })
      .limit(limit)
      .lean();

    return players.map((player, idx) => ({
      rank: idx + 1,
      ...player,
    }));
  } catch (err) {
    logger.error('Failed to fetch streak leaderboard', { error: err.message });
    throw err;
  }
};

/**
 * Get win rate leaderboard.
 * @param {Number} minMatches - Minimum matches played filter (default 5)
 * @param {Number} limit - Number of players (default 50)
 * @returns {Array} - Top players by win rate
 */
export const getWinRateLeaderboard = async (minMatches = 5, limit = 50) => {
  try {
    const players = await User.find({
      'stats.matchesPlayed': { $gte: minMatches },
    })
      .select('name email level stats xp -passwordHash')
      .lean();

    // Calculate win rates and sort
    const withWinRate = players.map((p) => ({
      ...p,
      winRate: p.stats.matchesPlayed > 0 
        ? (p.stats.matchesWon / p.stats.matchesPlayed * 100).toFixed(1)
        : 0,
    }))
    .sort((a, b) => parseFloat(b.winRate) - parseFloat(a.winRate))
    .slice(0, limit);

    return withWinRate.map((player, idx) => ({
      rank: idx + 1,
      ...player,
    }));
  } catch (err) {
    logger.error('Failed to fetch win rate leaderboard', { error: err.message });
    throw err;
  }
};

/**
 * Compare two players' stats.
 * @param {String} userId1 - First user ID
 * @param {String} userId2 - Second user ID
 * @returns {Object} - Comparison data for both players
 */
export const compareUsers = async (userId1, userId2) => {
  try {
    const [user1, user2] = await Promise.all([
      User.findById(userId1).select('-passwordHash').lean(),
      User.findById(userId2).select('-passwordHash').lean(),
    ]);

    if (!user1 || !user2) return null;

    const winRate1 = user1.stats.matchesPlayed > 0
      ? (user1.stats.matchesWon / user1.stats.matchesPlayed * 100).toFixed(1)
      : 0;
    const winRate2 = user2.stats.matchesPlayed > 0
      ? (user2.stats.matchesWon / user2.stats.matchesPlayed * 100).toFixed(1)
      : 0;

    return {
      user1: {
        ...user1,
        winRate: parseFloat(winRate1),
      },
      user2: {
        ...user2,
        winRate: parseFloat(winRate2),
      },
      xpDiff: user1.xp - user2.xp,
      levelDiff: user1.level - user2.level,
      winsDiff: user1.stats.matchesWon - user2.stats.matchesWon,
    };
  } catch (err) {
    logger.error('Failed to compare users', { userId1, userId2, error: err.message });
    throw err;
  }
};

/**
 * Get weekly leaderboard (top players from last 7 days).
 * @param {Number} limit - Number of players (default 50)
 * @returns {Array} - Top players by recent wins
 */
export const getWeeklyLeaderboard = async (limit = 50) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const players = await Match.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          status: 'finished',
        },
      },
      {
        $unwind: '$players',
      },
      {
        $match: {
          $expr: { $eq: ['$players.userId', '$winnerId'] },
        },
      },
      {
        $group: {
          _id: '$players.userId',
          weeklyWins: { $sum: 1 },
        },
      },
      {
        $sort: { weeklyWins: -1 },
      },
      {
        $limit: limit,
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo',
        },
      },
    ]);

    return players.map((p, idx) => ({
      rank: idx + 1,
      userId: p._id,
      weeklyWins: p.weeklyWins,
      name: p.userInfo[0]?.name || 'Unknown',
      level: p.userInfo[0]?.level || 1,
      xp: p.userInfo[0]?.xp || 0,
    }));
  } catch (err) {
    logger.error('Failed to fetch weekly leaderboard', { error: err.message });
    throw err;
  }
};
