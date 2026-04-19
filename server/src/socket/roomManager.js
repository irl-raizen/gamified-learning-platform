// server/src/socket/roomManager.js
// Manages game rooms for multiplayer matches

import { logger } from '../utils/logger.js';

class RoomManager {
  constructor() {
    this.rooms = new Map();
    this.userRooms = new Map(); // Track which room each user is in
  }

  /**
   * Generate a unique room code (6-character alphanumeric)
   */
  generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Ensure uniqueness
    if (this.rooms.has(code)) {
      return this.generateRoomCode();
    }
    return code;
  }

  /**
   * Create a new room
   * @param {String} userId - Creator's user ID
   * @param {String} userName - Creator's username
   * @returns {Object} Room object with code and details
   */
  createRoom(userId, userName) {
    const roomCode = this.generateRoomCode();
    const room = {
      code: roomCode,
      createdAt: new Date(),
      createdBy: userId,
      players: [
        {
          id: userId,
          name: userName,
          joinedAt: new Date(),
          status: 'ready',
          code: null,
        },
      ],
      status: 'waiting', // waiting, in-progress, completed
      selectedChallenge: null,
      maxPlayers: 2,
      matchStartedAt: null,
      matchEndedAt: null,
    };

    this.rooms.set(roomCode, room);
    this.userRooms.set(userId, roomCode);

    logger.info('Room created', {
      roomCode,
      createdBy: userId,
      creator: userName,
    });

    return room;
  }

  /**
   * Join an existing room
   * @param {String} roomCode - Room code to join
   * @param {String} userId - User ID joining
   * @param {String} userName - Username
   * @returns {Object|null} Room object if successful, null otherwise
   */
  joinRoom(roomCode, userId, userName) {
    const room = this.rooms.get(roomCode);

    // Room doesn't exist
    if (!room) {
      logger.warn('Room not found', { roomCode, userId });
      return null;
    }

    // Room is full
    if (room.players.length >= room.maxPlayers) {
      logger.warn('Room is full', { roomCode, userId });
      return null;
    }

    // User is already in another room
    if (this.userRooms.has(userId) && this.userRooms.get(userId) !== roomCode) {
      logger.warn('User already in another room', { userId, currentRoom: this.userRooms.get(userId), attemptedRoom: roomCode });
      return null;
    }

    // Add player to room
    room.players.push({
      id: userId,
      name: userName,
      joinedAt: new Date(),
      status: 'ready',
      code: null,
    });

    this.userRooms.set(userId, roomCode);

    logger.info('Player joined room', {
      roomCode,
      userId,
      userName,
      totalPlayers: room.players.length,
    });

    return room;
  }

  /**
   * Leave a room
   * @param {String} userId - User ID leaving
   * @returns {String|null} Room code if room was deleted, null otherwise
   */
  leaveRoom(userId) {
    const roomCode = this.userRooms.get(userId);

    if (!roomCode) {
      return null;
    }

    const room = this.rooms.get(roomCode);
    if (!room) {
      this.userRooms.delete(userId);
      return null;
    }

    // Remove player from room
    room.players = room.players.filter(p => p.id !== userId);
    this.userRooms.delete(userId);

    logger.info('Player left room', {
      roomCode,
      userId,
      remainingPlayers: room.players.length,
    });

    // Delete room if empty
    if (room.players.length === 0) {
      this.rooms.delete(roomCode);
      logger.info('Room deleted (empty)', { roomCode });
      return roomCode;
    }

    return null;
  }

  /**
   * Get room by code
   * @param {String} roomCode
   * @returns {Object|null}
   */
  getRoom(roomCode) {
    return this.rooms.get(roomCode) || null;
  }

  /**
   * Get user's current room
   * @param {String} userId
   * @returns {Object|null}
   */
  getUserRoom(userId) {
    const roomCode = this.userRooms.get(userId);
    return roomCode ? this.rooms.get(roomCode) : null;
  }

  /**
   * Update player status in room
   * @param {String} roomCode
   * @param {String} userId
   * @param {String} status - 'ready', 'submitted', 'idle'
   */
  updatePlayerStatus(roomCode, userId, status) {
    const room = this.rooms.get(roomCode);
    if (!room) return false;

    const player = room.players.find(p => p.id === userId);
    if (!player) return false;

    player.status = status;
    player.lastStatusUpdate = new Date();
    return true;
  }

  /**
   * Set player's submitted code
   * @param {String} roomCode
   * @param {String} userId
   * @param {String} code
   * @param {String} language
   */
  setPlayerCode(roomCode, userId, code, language) {
    const room = this.rooms.get(roomCode);
    if (!room) return false;

    const player = room.players.find(p => p.id === userId);
    if (!player) return false;

    player.code = code;
    player.language = language;
    player.submittedAt = new Date();
    return true;
  }

  /**
   * Check if room is ready to start (both players joined)
   * @param {String} roomCode
   * @returns {Boolean}
   */
  isRoomReady(roomCode) {
    const room = this.rooms.get(roomCode);
    return room && room.players.length === room.maxPlayers && room.status === 'waiting';
  }

  /**
   * Start match in room
   * @param {String} roomCode
   * @param {String} challengeId
   */
  startMatch(roomCode, challengeId) {
    const room = this.rooms.get(roomCode);
    if (!room) return false;

    room.status = 'in-progress';
    room.selectedChallenge = challengeId;
    room.matchStartedAt = new Date();
    
    // Reset player states for match
    room.players.forEach(p => {
      p.status = 'coding';
      p.code = null;
    });

    logger.info('Match started', {
      roomCode,
      challengeId,
      players: room.players.length,
    });

    return true;
  }

  /**
   * Submit solution in match
   * @param {String} roomCode
   * @param {String} userId
   * @param {String} code
   * @param {String} language
   * @param {Number} timeTaken
   */
  submitSolution(roomCode, userId, code, language, timeTaken) {
    const room = this.rooms.get(roomCode);
    if (!room) return false;

    const player = room.players.find(p => p.id === userId);
    if (!player) return false;

    player.code = code;
    player.language = language;
    player.timeTaken = timeTaken;
    player.submittedAt = new Date();
    player.status = 'submitted';

    logger.info('Solution submitted in match', {
      roomCode,
      userId,
      language,
      timeTaken,
    });

    return true;
  }

  /**
   * Set test results for a player
   * @param {String} roomCode
   * @param {String} userId
   * @param {Boolean} passed
   * @param {Number} passedCount
   * @param {Number} totalCount
   */
  setPlayerResult(roomCode, userId, passed, passedCount, totalCount) {
    const room = this.rooms.get(roomCode);
    if (!room) return false;

    const player = room.players.find(p => p.id === userId);
    if (!player) return false;

    player.passed = passed;
    player.passedCount = passedCount;
    player.totalCount = totalCount;
    player.completedAt = new Date();

    return true;
  }

  /**
   * Check if all players have submitted
   * @param {String} roomCode
   * @returns {Boolean}
   */
  allPlayersSubmitted(roomCode) {
    const room = this.rooms.get(roomCode);
    if (!room) return false;
    return room.players.every(p => p.status === 'submitted');
  }

  /**
   * End match and cleanup
   * @param {String} roomCode
   */
  endMatch(roomCode) {
    const room = this.rooms.get(roomCode);
    if (!room) return false;

    room.status = 'completed';
    room.matchEndedAt = new Date();

    logger.info('Match ended', {
      roomCode,
      winners: room.players.filter(p => p.passed).length,
    });

    return true;
  }

  /**
   * Get all active rooms (for admin/stats)
   * @returns {Array}
   */
  getAllRooms() {
    return Array.from(this.rooms.values());
  }

  /**
   * Get room stats
   * @returns {Object}
   */
  getStats() {
    const rooms = Array.from(this.rooms.values());
    return {
      totalRooms: rooms.length,
      activeMatches: rooms.filter(r => r.status === 'in-progress').length,
      waitingRooms: rooms.filter(r => r.status === 'waiting').length,
      totalPlayers: Array.from(this.userRooms.keys()).length,
    };
  }
}

// Export singleton instance
export const roomManager = new RoomManager();
