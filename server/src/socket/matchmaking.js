// src/socket/matchmaking.js
// Manages the queue of waiting players and pairs them for battles.

import { logger } from '../utils/logger.js';
import { createMatch } from './state/matchStore.js';
import { SOCKET_EVENTS } from '../shared/constants/socketEvents.js';

/**
 * In-memory queue of waiting players.
 * Shape: [{ userId, socketId, username, socket }, ...]
 */
let queue = [];

/**
 * Add player to queue.
 * When 2 players are queued, create a match and start the game.
 */
export const addToQueue = (socket, user) => {
  const player = {
    userId: user.userId,
    socketId: socket.id,
    username: user.name,
    socket,
    joinedAt: Date.now(),
  };

  queue.push(player);
  logger.info('Player joined queue', {
    userId: user.userId,
    queueSize: queue.length,
  });

  // Notify player they're waiting
  socket.emit(SOCKET_EVENTS.QUEUE_WAITING, {
    position: queue.length,
    message: `Waiting for opponent... (${queue.length} in queue)`,
  });

  // Try to match if 2+ players waiting
  if (queue.length >= 2) {
    matchPlayers(socket.io);
  }
};

/**
 * Remove player from queue.
 */
export const removeFromQueue = (socketId) => {
  const index = queue.findIndex(p => p.socketId === socketId);
  if (index !== -1) {
    const player = queue.splice(index, 1)[0];
    logger.info('Player left queue', {
      userId: player.userId,
      queueSize: queue.length,
    });
    return player;
  }
  return null;
};

/**
 * Find player in queue by socketId.
 */
export const findInQueue = (socketId) => {
  return queue.find(p => p.socketId === socketId);
};

/**
 * Match two players from queue.
 * Creates a room, sends match:start to both.
 */
export const matchPlayers = (io) => {
  if (queue.length < 2) return;

  // Pop first 2 players
  const player1 = queue.shift();
  const player2 = queue.shift();

  logger.info('Players matched', {
    player1Id: player1.userId,
    player2Id: player2.userId,
  });

  // Create match with random challenge
  const roomId = `battle_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  // Fetch a random challenge from DB (simplified — in production, pick by difficulty)
  const match = createMatch(roomId, [
    { userId: player1.userId, socketId: player1.socketId, username: player1.username },
    { userId: player2.userId, socketId: player2.socketId, username: player2.username },
  ], null); // Challenge will be picked server-side or by client preference

  // Add both sockets to the room
  player1.socket.join(roomId);
  player2.socket.join(roomId);

  // Emit match:start to both players
  io.to(roomId).emit(SOCKET_EVENTS.MATCH_START, {
    roomId,
    players: [
      { userId: player1.userId, username: player1.username },
      { userId: player2.userId, username: player2.username },
    ],
    startedAt: new Date().toISOString(),
  });

  logger.info('Match started', { roomId });
};

/**
 * Get current queue size (for debugging).
 */
export const getQueueSize = () => queue.length;

/**
 * Clear queue (for testing/reset).
 */
export const clearQueue = () => {
  queue = [];
};
