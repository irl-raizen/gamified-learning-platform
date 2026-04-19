
// src/socket/socketManager.js
// Socket.IO event handlers for multiplayer queue, matchmaking, and real-time gameplay.

import { SOCKET_EVENTS } from '../shared/constants/socketEvents.js';
import { logger } from '../utils/logger.js';
import { addToQueue, removeFromQueue } from './matchmaking.js';
import { recordSubmission, bothPlayersSubmitted, getMatchResult, handlePlayerDisconnect } from './gameRoom.js';
import { getMatch, updateMatch, deleteMatch } from './state/matchStore.js';
import { evaluateCode } from '../services/challengeService.js';
import { finalizeMatch, recordAbandonedMatch } from '../services/matchResultService.js';
import { registerRoomHandlers } from './roomEvents.js';
import { Challenge } from '../models/Challenge.js';

/**
 * Register all Socket.IO event handlers.
 * Called once during server startup.
 */
export const registerSocketHandlers = (io) => {
  io.on('connection', async (socket) => {
    const userId = socket.user.userId;
    const username = socket.user.name;

    logger.info('Client connected', { socketId: socket.id, userId });

    // Register room event handlers for private 1v1 matches
    registerRoomHandlers(socket, io);

    // ──────────────────────────────────────────────────────
    // QUEUE: Join
    // ──────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.QUEUE_JOIN, () => {
      logger.info('Player joining queue', { userId });
      addToQueue(socket, socket.user);
    });

    // ──────────────────────────────────────────────────────
    // QUEUE: Leave
    // ──────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.QUEUE_LEAVE, () => {
      const player = removeFromQueue(socket.id);
      if (player) {
        logger.info('Player left queue', { userId });
        socket.emit(SOCKET_EVENTS.QUEUE_LEAVE, { message: 'Left queue' });
      }
    });

    // ──────────────────────────────────────────────────────
    // GAME: Submit solution
    // ──────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.GAME_SUBMIT, async (data) => {
      const { roomId, code, challengeId, timeTaken } = data;

      try {
        const match = getMatch(roomId);
        if (!match) {
          socket.emit('error', { message: 'Match not found' });
          return;
        }

        const challenge = await Challenge.findById(challengeId);
        if (!challenge) {
          socket.emit('error', { message: 'Challenge not found' });
          return;
        }

        // Evaluate code in VM sandbox
        const testResults = evaluateCode(code, challenge.testCases);
        const passedCount = testResults.filter(t => t.passed).length;
        const totalCount = testResults.length;
        const allPassed = passedCount === totalCount;

        // Record submission
        recordSubmission(roomId, userId, {
          code,
          passedCount,
          totalCount,
          passed: allPassed,
          testResults,
          timeTaken,
        });

        // Notify player their submission was recorded
        socket.emit(SOCKET_EVENTS.GAME_UPDATE, {
          type: 'submission_confirmed',
          passedCount,
          totalCount,
          passed: allPassed,
        });

        // Notify opponent that someone submitted
        socket.to(roomId).emit(SOCKET_EVENTS.GAME_OPPONENT_DONE, {
          message: 'Opponent has submitted their solution',
        });

        logger.info('Submission evaluated', {
          roomId,
          userId,
          passed: allPassed,
          passedCount,
          totalCount,
        });

        // If both submitted, emit match result
        if (bothPlayersSubmitted(roomId)) {
          const result = getMatchResult(roomId);
          const winnerId = result.winner;

          try {
            // Finalize match: calculate scores, award XP, update stats, persist to DB
            const match = getMatch(roomId);
            const { results } = await finalizeMatch({
              roomId,
              players: match.players,
              challenge: match.challenge,
              submissions: match.submissions,
              winnerId,
            });

            // Emit result to both players with full scoring breakdown
            io.to(roomId).emit(SOCKET_EVENTS.MATCH_RESULT, {
              winner: winnerId,
              submissions: result.submissions,
              scores: results.map(r => ({
                userId: r.userId,
                score: r.score,
                xpAwarded: r.xpAwarded,
                passedCount: r.passedCount,
                totalCount: r.totalCount,
              })),
            });

            logger.info('Match finished and finalized', { roomId, winner: winnerId });
          } catch (err) {
            logger.error('Failed to finalize match', { roomId, error: err.message });
            io.to(roomId).emit('error', { message: 'Failed to process match results' });
          }

          // Schedule cleanup after 5s
          setTimeout(() => deleteMatch(roomId), 5000);
        }
      } catch (err) {
        logger.error('Submission error', { roomId, userId, error: err.message });
        socket.emit('error', { message: 'Failed to evaluate submission' });
      }
    });

    // ──────────────────────────────────────────────────────
    // GAME: Tick (timer sync)
    // ──────────────────────────────────────────────────────
    socket.on(SOCKET_EVENTS.GAME_TICK, (data) => {
      const { roomId, elapsed } = data;
      const match = getMatch(roomId);

      if (match && match.status === 'active') {
        // Broadcast timer to opponent (for sync)
        socket.to(roomId).emit(SOCKET_EVENTS.GAME_TICK, { elapsed });
      }
    });

    // ──────────────────────────────────────────────────────
    // DISCONNECT
    // ──────────────────────────────────────────────────────
    socket.on('disconnect', async (reason) => {
      logger.info('Client disconnected', { userId, socketId: socket.id, reason });

      // Try to remove from queue
      removeFromQueue(socket.id);

      // Try to mark in-match player as disconnected
      const result = handlePlayerDisconnect(socket.id);
      if (result) {
        const { roomId, match } = result;
        const opponent = match.players.find(p => p.socketId !== socket.id);

        if (opponent && match.status === 'active') {
          // Opponent wins by forfeit
          try {
            await recordAbandonedMatch({
              roomId,
              players: match.players,
              challenge: match.challenge,
              winnerId: opponent.userId,
              abandonReason: 'player_disconnected',
            });

            io.to(opponent.socketId).emit(SOCKET_EVENTS.MATCH_ABANDONED, {
              reason: 'opponent_disconnected',
              winner: opponent.userId,
              xpAwarded: 25,
            });

            logger.info('Abandoned match recorded', { roomId, winner: opponent.userId });
          } catch (err) {
            logger.error('Failed to record abandoned match', { roomId, error: err.message });
          }
        }

        deleteMatch(roomId);
      }
    });
  });

  logger.info('Socket handlers registered');
};

/**
 * Utility to emit to a specific room (useful for external calls).
 */
export const emitToRoom = (io, roomId, event, data) => {
  io.to(roomId).emit(event, data);
};