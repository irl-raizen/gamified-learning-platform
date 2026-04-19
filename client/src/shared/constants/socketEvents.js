// src/shared/constants/socketEvents.js
// Exact mirror of server/src/shared/constants/socketEvents.js
// Keep both files in sync manually (or via a shared workspace in monorepo)

export const SOCKET_EVENTS = {
  QUEUE_JOIN:          'queue:join',
  QUEUE_LEAVE:         'queue:leave',
  QUEUE_WAITING:       'queue:waiting',
  ROOM_CREATE:         'room:create',
  ROOM_JOIN:           'room:join',
  ROOM_LEAVE:          'room:leave',
  ROOM_START:          'room:start',
  ROOM_UPDATE:         'room:update',
  ROOM_FULL:           'room:full',
  ROOM_ERROR:          'room:error',
  MATCH_START:         'match:start',
  MATCH_RESULT:        'match:result',
  MATCH_ABANDONED:     'match:abandoned',
  GAME_SUBMIT:         'game:submit',
  GAME_UPDATE:         'game:update',
  GAME_TICK:           'game:tick',
  GAME_OPPONENT_DONE:  'game:opponentDone',
};