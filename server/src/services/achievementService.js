// src/services/achievementService.js
// Manages achievement unlocks and streak tracking for players.

import { User } from '../models/User.js';
import { logger } from '../utils/logger.js';

const ACHIEVEMENT_CRITERIA = {
  first_win: { condition: (user) => user.stats.matchesWon === 1 },
  win_10: { condition: (user) => user.stats.matchesWon === 10 },
  win_50: { condition: (user) => user.stats.matchesWon === 50 },
  streak_5: { condition: (user) => user.streaks.current >= 5 },
  streak_10: { condition: (user) => user.streaks.current >= 10 },
  level_5: { condition: (user) => user.level >= 5 },
  level_10: { condition: (user) => user.level >= 10 },
  challenge_expert: { condition: (user) => user.stats.solvedCount >= 25 },
};

/**
 * Update win streak after a match.
 * @param {String} userId - User ID
 * @param {Boolean} isWin - Whether player won
 * @returns {Object} - Updated user streaks
 */
export const updateStreak = async (userId, isWin) => {
  try {
    const user = await User.findById(userId);
    if (!user) return null;

    if (isWin) {
      user.streaks.current = (user.streaks.current || 0) + 1;
      user.streaks.lastWinAt = new Date();

      // Update longest streak if needed
      if (user.streaks.current > user.streaks.longest) {
        user.streaks.longest = user.streaks.current;
      }
    } else {
      // Reset current streak on loss
      user.streaks.current = 0;
    }

    await user.save();
    return user.streaks;
  } catch (err) {
    logger.error('Failed to update streak', { userId, error: err.message });
    throw err;
  }
};

/**
 * Check and award achievements based on user stats.
 * @param {String} userId - User ID
 * @returns {Array} - Newly unlocked achievements
 */
export const checkAndAwardAchievements = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return [];

    const newAchievements = [];

    for (const [achievementId, criteria] of Object.entries(ACHIEVEMENT_CRITERIA)) {
      // Skip if already has achievement
      if (user.achievements.includes(achievementId)) {
        continue;
      }

      // Check if criteria is met
      if (criteria.condition(user)) {
        user.achievements.push(achievementId);
        newAchievements.push(achievementId);
      }
    }

    if (newAchievements.length > 0) {
      await user.save();
      logger.info('Achievements unlocked', { userId, achievements: newAchievements });
    }

    return newAchievements;
  } catch (err) {
    logger.error('Failed to check achievements', { userId, error: err.message });
    throw err;
  }
};

/**
 * Get achievement metadata for display.
 * @returns {Object} - Achievement display info
 */
export const getAchievementMetadata = () => {
  return {
    first_win: {
      name: 'First Victory',
      description: 'Win your first match',
      icon: '🎉',
      points: 10,
    },
    win_10: {
      name: 'Rising Star',
      description: 'Win 10 matches',
      icon: '⭐',
      points: 50,
    },
    win_50: {
      name: 'Legend',
      description: 'Win 50 matches',
      icon: '👑',
      points: 250,
    },
    streak_5: {
      name: 'On Fire',
      description: 'Win 5 matches in a row',
      icon: '🔥',
      points: 75,
    },
    streak_10: {
      name: 'Unstoppable',
      description: 'Win 10 matches in a row',
      icon: '⚡',
      points: 200,
    },
    level_5: {
      name: 'Intermediate Coder',
      description: 'Reach level 5',
      icon: '📚',
      points: 100,
    },
    level_10: {
      name: 'Master Coder',
      description: 'Reach level 10',
      icon: '🏆',
      points: 300,
    },
    challenge_expert: {
      name: 'Challenge Expert',
      description: 'Solve 25 challenges',
      icon: '💪',
      points: 150,
    },
  };
};

/**
 * Get user's unlocked achievements with metadata.
 * @param {String} userId - User ID
 * @returns {Array} - Achievements with metadata
 */
export const getUserAchievements = async (userId) => {
  try {
    const user = await User.findById(userId).select('achievements');
    if (!user) return [];

    const metadata = getAchievementMetadata();
    return user.achievements.map((id) => ({
      id,
      ...metadata[id],
    }));
  } catch (err) {
    logger.error('Failed to fetch user achievements', { userId, error: err.message });
    throw err;
  }
};
