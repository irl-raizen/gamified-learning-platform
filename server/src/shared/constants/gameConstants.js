// src/shared/constants/gameConstants.js
// Single source of truth for all game tuning values.
// Imported by services, socket handlers, and (a copy) by the client.

export const GAME = {
  // Match settings
  MATCH_DURATION_SECONDS:  300,    // 5 minutes per battle
  MATCHMAKING_TIMEOUT_MS:  30_000, // abandon queue if no opponent in 30s

  // XP rewards
  XP_WIN:          100,
  XP_LOSS:          25,
  XP_SOLO_CORRECT:  50,

  // Leveling — XP required to reach the NEXT level
  // Level 1→2: 200 XP, Level 2→3: 400 XP, etc.
  xpToNextLevel: (level) => level * 200,

  // Scoring weights (used in scoreService)
  SCORE_WEIGHT: {
    ACCURACY: 0.6,   // 60% of score from test cases passed
    SPEED:    0.4,   // 40% from time remaining
  },

  // Bcrypt
  SALT_ROUNDS: 12,
};