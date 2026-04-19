
import { logger } from '../../utils/logger.js';
import { GAME } from '../../shared/constants/gameConstants.js';

/**
 * In-memory store for active matches.
 *
 * Match shape:
 * {
 *   roomId:      string,
 *   players:     [{ userId, socketId, username }],
 *   challenge:   { id, title, testCases },
 *   submissions: { [userId]: { code, passed, timeTaken } },
 *   startedAt:   Date | null,
 *   status:      'waiting' | 'active' | 'finished',
 *   _timeoutRef: NodeJS.Timeout | null    ← internal, not exposed
 * }
 */

const store = new Map();

// ─── Core CRUD ───────────────────────────────────────────────

export const createMatch = (roomId, players, challenge) => {
  const match = {
    roomId,
    players,
    challenge,
    submissions: {},
    startedAt: null,
    status: 'waiting',
    _timeoutRef: null,
  };
  store.set(roomId, match);
  logger.info('Match created', { roomId, players: players.map(p => p.userId) });
  return match;
};

export const getMatch = (roomId) => store.get(roomId) ?? null;

export const updateMatch = (roomId, updates) => {
  const match = store.get(roomId);
  if (!match) return null;
  const updated = { ...match, ...updates };
  store.set(roomId, updated);
  return updated;
};

// ─── Timeout cleanup ─────────────────────────────────────────

/**
 * Registers an auto-expiry timer for a match.
 * If the match is still active after MATCH_DURATION_SECONDS + buffer,
 * it is forcibly cleaned up to prevent ghost entries.
 *
 * Call this the moment a match transitions to 'active'.
 */
export const scheduleMatchCleanup = (roomId, onExpire) => {
  const match = store.get(roomId);
  if (!match) return;

  // Buffer: duration + 30s grace for slow submissions
  const ttl = (GAME.MATCH_DURATION_SECONDS + 30) * 1000;

  const ref = setTimeout(() => {
    const current = store.get(roomId);
    if (current && current.status !== 'finished') {
      logger.warn('Match expired — forcing cleanup', { roomId });
      onExpire(roomId);   // caller handles broadcasting & DB write
      deleteMatch(roomId);
    }
  }, ttl);

  store.set(roomId, { ...match, _timeoutRef: ref });
};

// ─── Disconnect handling ──────────────────────────────────────

/**
 * Called when a socket disconnects unexpectedly.
 * Returns the affected match (if any) so the caller can
 * decide whether to award forfeit XP, notify the opponent, etc.
 *
 * Removes the player's socketId from the match but does NOT
 * delete the match — the caller decides the outcome.
 */
export const handlePlayerDisconnect = (socketId) => {
  for (const [roomId, match] of store.entries()) {
    const playerIndex = match.players.findIndex(p => p.socketId === socketId);

    if (playerIndex !== -1) {
      logger.warn('Player disconnected from active match', {
        roomId,
        userId: match.players[playerIndex].userId,
      });

      // Mark that player as disconnected (keep entry for opponent resolution)
      const updatedPlayers = match.players.map(p =>
        p.socketId === socketId ? { ...p, disconnected: true } : p
      );

      store.set(roomId, { ...match, players: updatedPlayers });
      return { roomId, match: store.get(roomId) };
    }
  }
  return null;   // socket wasn't in any match
};

// ─── Delete + cancel timer ────────────────────────────────────

export const deleteMatch = (roomId) => {
  const match = store.get(roomId);
  if (!match) return;

  if (match._timeoutRef) {
    clearTimeout(match._timeoutRef);  // cancel expiry timer
  }

  store.delete(roomId);
  logger.info('Match deleted from store', { roomId });
};

// ─── Diagnostics ─────────────────────────────────────────────

export const getActiveMatchCount = () =>
  [...store.values()].filter(m => m.status === 'active').length;

export const getAllActive = () =>
  [...store.values()].filter(m => m.status === 'active');