// src/models/User.js
// Core user schema.
// passwordHash is NEVER returned by default (select: false).
// XP and level are managed exclusively through xpService — never set directly.

import mongoose from 'mongoose';
import { GAME } from '../shared/constants/gameConstants.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, 'Name is required'],
      trim:      true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },

    passwordHash: {
      type:     String,
      required: true,
      select:   false,  // never included in query results unless explicitly requested
    },

    xp: {
      type:    Number,
      default: 0,
      min:     0,
    },

    level: {
      type:    Number,
      default: 1,
      min:     1,
    },

    stats: {
      matchesPlayed: { type: Number, default: 0 },
      matchesWon:    { type: Number, default: 0 },
      solvedCount:   { type: Number, default: 0 },
    },

    streaks: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastWinAt: Date,
    },

    achievements: [
      {
        type: String,
        enum: ['first_win', 'win_10', 'win_50', 'streak_5', 'streak_10', 'level_5', 'level_10', 'challenge_expert'],
      },
    ],

    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  {
    timestamps: true,  // adds createdAt, updatedAt automatically
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// email is already indexed via unique: true
// Leaderboard queries sort by xp DESC — this index makes them fast
userSchema.index({ xp: -1 });
// Time-based leaderboard indexes
userSchema.index({ 'streaks.current': -1 });
userSchema.index({ 'stats.matchesWon': -1 });

// ─── Instance method ──────────────────────────────────────────────────────────
// Returns a safe public profile (no passwordHash, no internal fields)
userSchema.methods.toPublicJSON = function () {
  return {
    id:        this._id,
    name:      this.name,
    email:     this.email,
    xp:        this.xp,
    level:     this.level,
    stats:     this.stats,
    streaks:   this.streaks,
    achievements: this.achievements,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);