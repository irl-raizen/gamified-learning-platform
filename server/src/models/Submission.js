// src/models/Submission.js
// Records every code submission — solo or multiplayer.

import mongoose from 'mongoose';

// Result of each individual test case
const testResultSchema = new mongoose.Schema(
  {
    description: String,
    input:       String,
    expected:    String,
    received:    String,
    passed:      Boolean,
    error:       String,   // runtime error message if evaluation threw
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      index:    true,
    },

    challengeId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Challenge',
      required: true,
      index:    true,
    },

    // matchId is null for solo play
    matchId: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     'Match',
      default: null,
    },

    code: {
      type:      String,
      required:  true,
      maxlength: [50_000, 'Submission too large'],
    },

    // NEW: Programming language used for submission
    language: {
      type:    String,
      enum:    ['javascript', 'python', 'cpp', 'java', 'c', 'csharp', 'typescript', 'php', 'go', 'rust', 'swift', 'kotlin', 'ruby', 'sql', 'r'],
      default: 'javascript',
    },

    // Aggregated result
    passed:        { type: Boolean, required: true },
    passedCount:   { type: Number,  default: 0 },
    totalCount:    { type: Number,  default: 0 },
    xpAwarded:     { type: Number,  default: 0 },

    // Time from challenge load to submission (seconds)
    timeTaken: {
      type:    Number,
      default: 0,
      min:     0,
    },

    // Per-test-case breakdown
    testResults: [testResultSchema],

    // 'solo' | 'multiplayer'
    mode: {
      type:    String,
      enum:    ['solo', 'multiplayer'],
      default: 'solo',
    },
  },
  { timestamps: true }
);

// Compound index — quickly find a user's submissions for a challenge
submissionSchema.index({ userId: 1, challengeId: 1 });

export const Submission = mongoose.model('Submission', submissionSchema);