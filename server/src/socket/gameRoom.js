// src/socket/gameRoom.js
// Room-level utilities for managing player state, submissions, and match lifecycle.

import { logger } from '../utils/logger.js';
import { getMatch, updateMatch, deleteMatch } from './state/matchStore.js';
import { SOCKET_EVENTS } from '../shared/constants/socketEvents.js';

/**
 * Record a player's submission in a match.
 */
export const recordSubmission = (roomId, userId, submissionData) => {
  const match = getMatch(roomId);
  if (!match) {
    logger.warn('Match not found for submission', { roomId, userId });
    return null;
  }

  match.submissions[userId] = {
    ...submissionData,
    submittedAt: new Date().toISOString(),
  };

  logger.info('Submission recorded', { roomId, userId, passed: submissionData.passed });
  return match;
};

/**
 * Check if both players have submitted.
 */
export const bothPlayersSubmitted = (roomId) => {
  const match = getMatch(roomId);
  if (!match) return false;

  const submissionCount = Object.keys(match.submissions).length;
  return submissionCount === match.players.length;
};

/**
 * Get match result (who won).
 */
export const getMatchResult = (roomId) => {
  const match = getMatch(roomId);
  if (!match) return null;

  const submissions = Object.entries(match.submissions);
  if (submissions.length !== 2) {
    return null; // Not both submitted yet
  }

  const [userId1, sub1] = submissions[0];
  const [userId2, sub2] = submissions[1];

  // Winner: who passed more tests, or who submitted first if tied
  let winner = null;
  if (sub1.passedCount > sub2.passedCount) {
    winner = userId1;
  } else if (sub2.passedCount > sub1.passedCount) {
    winner = userId2;
  } else if (sub1.passedCount === sub2.passedCount) {
    // Tie: both passed same # tests. Winner = who submitted first (lower timestamp)
    const time1 = new Date(sub1.submittedAt).getTime();
    const time2 = new Date(sub2.submittedAt).getTime();
    winner = time1 <= time2 ? userId1 : userId2;
  }

  return {
    winner,
    submissions: {
      [userId1]: { ...sub1, userId: userId1 },
      [userId2]: { ...sub2, userId: userId2 },
    },
  };
};

/**
 * Mark a player as disconnected in a match.
 */
export const handlePlayerDisconnect = (socketId) => {
  for (const [roomId, match] of global.matchStore?.entries?.() || []) {
    const player = match.players.find(p => p.socketId === socketId);
    if (player) {
      player.disconnected = true;
      logger.info('Player marked disconnected', { roomId, userId: player.userId });
      return { roomId, match };
    }
  }
  return null;
};
