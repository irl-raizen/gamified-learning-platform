// src/shared/constants/socketEvents.js
// All socket event name strings live here.
// Import this on BOTH server and client — never hardcode event strings.

export const SOCKET_EVENTS = {
  // ── Queue ────────────────────────────────
  QUEUE_JOIN:     'queue:join',
  QUEUE_LEAVE:    'queue:leave',
  QUEUE_WAITING:  'queue:waiting',

  // ── Room (Private 1v1) ───────────────────
  ROOM_CREATE:    'room:create',
  ROOM_JOIN:      'room:join',
  ROOM_LEAVE:     'room:leave',
  ROOM_START:     'room:start',
  ROOM_UPDATE:    'room:update',
  ROOM_FULL:      'room:full',
  ROOM_ERROR:     'room:error',

  // ── Match lifecycle ───────────────────────
  MATCH_START:     'match:start',
  MATCH_RESULT:    'match:result',
  MATCH_ABANDONED: 'match:abandoned',

  // ── In-game ───────────────────────────────
  GAME_SUBMIT:        'game:submit',
  GAME_UPDATE:        'game:update',
  GAME_TICK:          'game:tick',
  GAME_OPPONENT_DONE: 'game:opponentDone',
};