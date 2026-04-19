// server/src/socket/roomEvents.js
// Socket.IO handlers for room-based multiplayer (private 1v1 matches)

import { SOCKET_EVENTS } from '../shared/constants/socketEvents.js';
import { roomManager } from './roomManager.js';
import { logger } from '../utils/logger.js';

/**
 * Register room event handlers
 * Called during socket connection setup
 */
export const registerRoomHandlers = (socket, io) => {
  const userId = socket.user.userId;
  const username = socket.user.name;

  // ────────────────────────────────────────────────────
  // ROOM: Create
  // ────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_CREATE, (data) => {
    try {
      const room = roomManager.createRoom(userId, username);

      // Join socket to room
      socket.join(room.code);

      logger.info('Room created by socket', {
        roomCode: room.code,
        userId,
        socketId: socket.id,
      });

      // Emit room details to creator
      socket.emit(SOCKET_EVENTS.ROOM_UPDATE, {
        event: 'room_created',
        room: {
          code: room.code,
          players: room.players.map(p => ({
            id: p.id,
            name: p.name,
            status: p.status,
          })),
          status: room.status,
          maxPlayers: room.maxPlayers,
        },
      });
    } catch (error) {
      logger.error('Error creating room', { userId, error: error.message });
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
        message: 'Failed to create room',
      });
    }
  });

  // ────────────────────────────────────────────────────
  // ROOM: Join
  // ────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_JOIN, (data) => {
    try {
      const { roomCode } = data;

      if (!roomCode) {
        socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
          message: 'Room code is required',
        });
        return;
      }

      const room = roomManager.joinRoom(roomCode, userId, username);

      if (!room) {
        socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
          message: 'Unable to join room. It may not exist or be full.',
        });
        return;
      }

      // Join socket to room
      socket.join(roomCode);

      logger.info('Player joined room via socket', {
        roomCode,
        userId,
        socketId: socket.id,
        totalPlayers: room.players.length,
      });

      // Notify all players in room about the update
      io.to(roomCode).emit(SOCKET_EVENTS.ROOM_UPDATE, {
        event: 'player_joined',
        room: {
          code: room.code,
          players: room.players.map(p => ({
            id: p.id,
            name: p.name,
            status: p.status,
          })),
          status: room.status,
          maxPlayers: room.maxPlayers,
        },
      });

      // If room is now full, both players are ready to select challenge
      if (roomManager.isRoomReady(roomCode)) {
        io.to(roomCode).emit(SOCKET_EVENTS.ROOM_UPDATE, {
          event: 'room_ready',
          message: 'All players joined! Select a challenge to start.',
        });
      }
    } catch (error) {
      logger.error('Error joining room', {
        userId,
        roomCode: data.roomCode,
        error: error.message,
      });
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
        message: 'Failed to join room',
      });
    }
  });

  // ────────────────────────────────────────────────────
  // ROOM: Start Match
  // ────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_START, (data) => {
    try {
      const { roomCode, challengeId } = data;

      if (!roomCode || !challengeId) {
        socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
          message: 'Room code and challenge ID are required',
        });
        return;
      }

      const room = roomManager.getRoom(roomCode);
      if (!room) {
        socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
          message: 'Room not found',
        });
        return;
      }

      // Check if user is in the room
      if (!room.players.some(p => p.id === userId)) {
        socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
          message: 'You are not in this room',
        });
        return;
      }

      // Start the match
      roomManager.startMatch(roomCode, challengeId);

      logger.info('Match started in room', {
        roomCode,
        challengeId,
        startedBy: userId,
      });

      // Notify all players that match has started
      io.to(roomCode).emit(SOCKET_EVENTS.MATCH_START, {
        roomCode,
        challengeId,
        matchStartedAt: room.matchStartedAt,
        opponents: room.players
          .filter(p => p.id !== userId)
          .map(p => ({
            id: p.id,
            name: p.name,
          })),
      });
    } catch (error) {
      logger.error('Error starting match', {
        userId,
        roomCode: data.roomCode,
        error: error.message,
      });
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
        message: 'Failed to start match',
      });
    }
  });

  // ────────────────────────────────────────────────────
  // ROOM: Submit Solution (room-based)
  // ────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.GAME_SUBMIT, (data) => {
    try {
      const { roomCode, code, language, challengeId, timeTaken } = data;

      if (!roomCode) {
        // Fall back to matchmaking mode (handled elsewhere)
        return;
      }

      const room = roomManager.getRoom(roomCode);
      if (!room) {
        socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
          message: 'Room not found',
        });
        return;
      }

      // Submit solution
      roomManager.submitSolution(roomCode, userId, code, language, timeTaken);

      logger.info('Solution submitted in room match', {
        roomCode,
        userId,
        language,
        timeTaken,
      });

      // Notify opponent that player submitted
      socket.to(roomCode).emit(SOCKET_EVENTS.GAME_UPDATE, {
        event: 'opponent_submitted',
        message: `${username} has submitted their solution`,
        timestamp: new Date(),
      });

      // Confirm submission to current player
      socket.emit(SOCKET_EVENTS.GAME_UPDATE, {
        event: 'submission_recorded',
        message: 'Your solution has been submitted',
      });

      // If both players submitted, match is complete
      if (roomManager.allPlayersSubmitted(roomCode)) {
        io.to(roomCode).emit(SOCKET_EVENTS.ROOM_UPDATE, {
          event: 'match_complete',
          message: 'Both players have submitted',
        });
      }
    } catch (error) {
      logger.error('Error submitting solution', {
        userId,
        roomCode: data.roomCode,
        error: error.message,
      });
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
        message: 'Failed to submit solution',
      });
    }
  });

  // ────────────────────────────────────────────────────
  // ROOM: Leave
  // ────────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_LEAVE, (data) => {
    try {
      const { roomCode } = data || {};

      const userRoom = roomManager.getUserRoom(userId);
      const targetRoom = roomCode || (userRoom ? userRoom.code : null);

      if (!targetRoom) {
        return;
      }

      const deletedRoom = roomManager.leaveRoom(userId);

      socket.leave(targetRoom);

      logger.info('Player left room', {
        roomCode: targetRoom,
        userId,
        socketId: socket.id,
      });

      // Notify remaining players
      const room = roomManager.getRoom(targetRoom);
      if (room && room.players.length > 0) {
        io.to(targetRoom).emit(SOCKET_EVENTS.ROOM_UPDATE, {
          event: 'player_left',
          players: room.players.map(p => ({
            id: p.id,
            name: p.name,
          })),
          message: `${username} has left the room`,
        });
      } else if (deletedRoom) {
        // Room was deleted (empty)
        io.to(targetRoom).emit(SOCKET_EVENTS.ROOM_UPDATE, {
          event: 'room_closed',
          message: 'The room has been closed',
        });
      }
    } catch (error) {
      logger.error('Error leaving room', {
        userId,
        error: error.message,
      });
    }
  });

  // ────────────────────────────────────────────────────
  // DISCONNECT: Clean up room on disconnect
  // ────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const room = roomManager.getUserRoom(userId);

    if (room) {
      const roomCode = room.code;
      const deletedRoom = roomManager.leaveRoom(userId);

      logger.info('Player disconnected from room', {
        roomCode,
        userId,
        socketId: socket.id,
      });

      // Notify remaining players
      const updatedRoom = roomManager.getRoom(roomCode);
      if (updatedRoom && updatedRoom.players.length > 0) {
        io.to(roomCode).emit(SOCKET_EVENTS.ROOM_UPDATE, {
          event: 'player_disconnected',
          players: updatedRoom.players.map(p => ({
            id: p.id,
            name: p.name,
          })),
          message: `${username} has disconnected`,
        });

        // If match was in progress, mark as abandoned
        if (updatedRoom.status === 'in-progress') {
          io.to(roomCode).emit(SOCKET_EVENTS.MATCH_ABANDONED, {
            reason: 'opponent_disconnected',
            message: `${username} has disconnected. Match abandoned.`,
          });
        }
      } else if (deletedRoom) {
        io.to(roomCode).emit(SOCKET_EVENTS.ROOM_UPDATE, {
          event: 'room_closed',
          message: 'The room has been closed',
        });
      }
    }
  });
};
