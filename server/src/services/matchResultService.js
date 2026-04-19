// src/services/matchResultService.js
// Calculates scores, finalizes match results, updates user stats.

import { Match } from '../models/Match.js';
import { User } from '../models/User.js';
import { awardXP } from './xpService.js';
import { updateStreak, checkAndAwardAchievements } from './achievementService.js';
import { logger } from '../utils/logger.js';

/**
 * Scoring algorithm:
 * Base: 50 XP for participating
 * Accuracy bonus: (passedCount / totalCount) * 50 XP
 * Speed bonus: (1 - timeTaken / 300) * 50 XP, capped at 300s (5min)
 * Winner bonus: +50 XP (total max: 150 XP)
 *
 * @returns { score, xpAwarded }
 */
export const calculateScore = (passedCount, totalCount, timeTaken, isWinner = false) => {
  const baseXP = 50;

  // Accuracy (0-50 XP)
  const accuracy = totalCount > 0 ? (passedCount / totalCount) : 0;
  const accuracyBonus = accuracy * 50;

  // Speed (0-50 XP): faster is better, 300s is the threshold
  const timeBonus = Math.max(0, 50 * (1 - Math.min(timeTaken, 300) / 300));

  // Winner bonus (50 XP)
  const winnerBonus = isWinner ? 50 : 0;

  const totalXP = baseXP + accuracyBonus + timeBonus + winnerBonus;

  return {
    score: Math.round(totalXP),
    xpAwarded: Math.round(totalXP),
    breakdown: {
      base: baseXP,
      accuracy: Math.round(accuracyBonus),
      speed: Math.round(timeBonus),
      winner: winnerBonus,
    },
  };
};

/**
 * Finalize a match: calculate scores, award XP, update stats, persist to DB.
 *
 * @param {Object} matchData - { roomId, players, challenge, submissions, winnerId }
 * @returns { matchId, results: [{ userId, score, xpAwarded }] }
 */
export const finalizeMatch = async (matchData) => {
  const { roomId, players, challenge, submissions, winnerId } = matchData;

  try {
    // Calculate score for each player
    const playerResults = await Promise.all(
      players.map(async (player) => {
        const submission = submissions[player.userId];
        if (!submission) {
          logger.warn('No submission found', { roomId, userId: player.userId });
          return {
            userId: player.userId,
            score: 0,
            xpAwarded: 0,
            passedCount: 0,
            totalCount: 0,
          };
        }

        const isWinner = winnerId && winnerId.toString() === player.userId.toString();
        const { score, xpAwarded } = calculateScore(
          submission.passedCount,
          submission.totalCount,
          submission.timeTaken,
          isWinner
        );

        // Award XP to user
        if (xpAwarded > 0) {
          await awardXP(player.userId, xpAwarded, 'battle');
        }

        // Update user battle stats
        await User.findByIdAndUpdate(player.userId, {
          $inc: {
            'stats.matchesPlayed': 1,
            ...(isWinner && { 'stats.matchesWon': 1 }),
          },
        });

        // Update streak and check for achievements
        await updateStreak(player.userId, isWinner);
        const newAchievements = await checkAndAwardAchievements(player.userId);

        return {
          userId: player.userId,
          score,
          xpAwarded,
          passedCount: submission.passedCount,
          totalCount: submission.totalCount,
          timeTaken: submission.timeTaken,
          newAchievements,
        };
      })
    );

    // Persist match to database
    const matchDoc = await Match.create({
      roomId,
      players: playerResults.map((result, idx) => ({
        userId: players[idx].userId,
        username: players[idx].username,
        passedCount: result.passedCount,
        totalCount: result.totalCount,
        timeTaken: result.timeTaken,
        score: result.score,
        xpAwarded: result.xpAwarded,
      })),
      challengeId: challenge?.id,
      challengeTitle: challenge?.title,
      difficulty: challenge?.difficulty,
      winnerId,
      status: 'finished',
    });

    logger.info('Match finalized', {
      roomId,
      matchId: matchDoc._id,
      winner: winnerId,
    });

    return {
      matchId: matchDoc._id,
      results: playerResults,
    };
  } catch (err) {
    logger.error('Failed to finalize match', { roomId, error: err.message });
    throw err;
  }
};

/**
 * Record a match that was abandoned before completion.
 */
export const recordAbandonedMatch = async (matchData) => {
  const { roomId, players, challenge, winnerId, abandonReason } = matchData;

  try {
    const matchDoc = await Match.create({
      roomId,
      players: players.map((p) => ({
        userId: p.userId,
        username: p.username,
      })),
      challengeId: challenge?.id,
      challengeTitle: challenge?.title,
      status: 'abandoned',
      abandonReason,
    });

    // Award forfeit XP to winner if exists
    if (winnerId) {
      await awardXP(winnerId, 25, 'battle_forfeit');
      await User.findByIdAndUpdate(winnerId, {
        $inc: { 'stats.matchesPlayed': 1, 'stats.matchesWon': 1 },
      });
    }

    logger.info('Abandoned match recorded', {
      roomId,
      matchId: matchDoc._id,
      reason: abandonReason,
    });

    return matchDoc._id;
  } catch (err) {
    logger.error('Failed to record abandoned match', { roomId, error: err.message });
    throw err;
  }
};
