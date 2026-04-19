// src/models/Match.js
// Persists completed multiplayer battle results to database.

import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    roomId: {
      type:     String,
      unique:   true,
      required: true,
      index:    true,
    },

    // Participants
    players: [
      {
        userId: {
          type:     mongoose.Schema.Types.ObjectId,
          ref:      'User',
          required: true,
        },
        username: String,
        // Submission stats
        passedCount: { type: Number, default: 0 },
        totalCount: { type: Number, default: 0 },
        timeTaken: { type: Number, default: 0 }, // seconds
        score: { type: Number, default: 0 },
        xpAwarded: { type: Number, default: 0 },
      },
    ],

    // Challenge info
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Challenge',
    },
    challengeTitle: String,
    difficulty: String,

    // Match outcome
    winnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null = tie/forfeit
    },
    duration: { type: Number, default: 0 }, // seconds

    // Status: 'active' | 'finished' | 'abandoned'
    status: {
      type: String,
      enum: ['active', 'finished', 'abandoned'],
      default: 'active',
    },

    abandonReason: String, // why match ended early
  },
  { timestamps: true }
);

// Indexes for queries
matchSchema.index({ 'players.userId': 1, createdAt: -1 }); // user's match history
matchSchema.index({ createdAt: -1 }); // recent matches
matchSchema.index({ winnerId: 1 }); // user's wins

export const Match = mongoose.model('Match', matchSchema);
