// src/services/xpService.js
// All XP and leveling logic lives here.
// Called after solo submissions and match completions.

import { User } from '../models/User.js';
import { GAME } from '../shared/constants/gameConstants.js';
import { logger } from '../utils/logger.js';

/**
 * Awards XP to a user and recalculates their level.
 *
 * @param   {string} userId   - Mongoose ObjectId string
 * @param   {number} amount   - XP to award
 * @param   {string} reason   - Log label ('solo_solve', 'match_win', 'match_loss')
 * @returns {number}          - Actual XP awarded (0 if user not found)
 */
export const awardXP = async (userId, amount, reason = 'unknown') => {
  const user = await User.findById(userId);
  if (!user) {
    logger.warn('awardXP called for unknown user', { userId });
    return 0;
  }

  const newXP    = user.xp + amount;
  const newLevel = calculateLevel(newXP);
  const levelUp  = newLevel > user.level;

  await User.findByIdAndUpdate(userId, {
    xp:    newXP,
    level: newLevel,
    ...(reason === 'solo_solve'  && { $inc: { 'stats.solvedCount': 1 } }),
    ...(reason === 'match_win'   && { $inc: { 'stats.matchesWon': 1, 'stats.matchesPlayed': 1 } }),
    ...(reason === 'match_loss'  && { $inc: { 'stats.matchesPlayed': 1 } }),
  });

  logger.info('XP awarded', { userId, amount, reason, newXP, newLevel, levelUp });

  return amount;
};

/**
 * Calculates the level for a given total XP.
 * Level 1 = 0 XP, Level 2 = 200 XP, Level 3 = 600 XP (cumulative)
 *
 * @param   {number} totalXP
 * @returns {number} level (minimum 1)
 */
export const calculateLevel = (totalXP) => {
  let level = 1;
  let xpThreshold = 0;

  while (true) {
    xpThreshold += GAME.xpToNextLevel(level);
    if (totalXP < xpThreshold) break;
    level++;
  }

  return level;
};

/**
 * Returns the XP breakdown for a user's current level.
 */
export const getLevelProgress = (totalXP) => {
  const level           = calculateLevel(totalXP);
  const xpForNext       = GAME.xpToNextLevel(level);

  // XP accumulated in previous levels
  let xpInPrevLevels = 0;
  for (let l = 1; l < level; l++) {
    xpInPrevLevels += GAME.xpToNextLevel(l);
  }

  const xpIntoLevel = totalXP - xpInPrevLevels;

  return {
    level,
    xpIntoLevel,
    xpForNext,
    percent: Math.min(Math.round((xpIntoLevel / xpForNext) * 100), 100),
  };
};