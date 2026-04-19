// src/models/Challenge.js
// Stores coding challenges with test cases and metadata.
// testCases are server-side only — never sent to the client in full.

import mongoose from 'mongoose';

// Individual test case — hidden from client during active gameplay
const testCaseSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },  // "Should return sum of two numbers"
    input:       { type: String, default: '' },      // args passed to the function (JSON string)
    expected:    { type: String, required: true },   // expected output (JSON string)
    isHidden:    { type: Boolean, default: false },  // hidden test cases revealed only after submit
  },
  { _id: false }
);

// Starter code template for each language
const starterCodeSchema = new mongoose.Schema(
  {
    javascript: { type: String, default: '' },
    python:     { type: String, default: '' },
    cpp:        { type: String, default: '' },
    java:       { type: String, default: '' },
    c:          { type: String, default: '' },
    csharp:     { type: String, default: '' },
    typescript: { type: String, default: '' },
    php:        { type: String, default: '' },
    go:         { type: String, default: '' },
    rust:       { type: String, default: '' },
    swift:      { type: String, default: '' },
    kotlin:     { type: String, default: '' },
    ruby:       { type: String, default: '' },
    sql:        { type: String, default: '' },
    r:          { type: String, default: '' },
  },
  { _id: false }
);

// Solution reference for each language (for testing/validation)
const solutionSchema = new mongoose.Schema(
  {
    javascript: { type: String, default: '' },
    python:     { type: String, default: '' },
    cpp:        { type: String, default: '' },
    java:       { type: String, default: '' },
    c:          { type: String, default: '' },
    csharp:     { type: String, default: '' },
    typescript: { type: String, default: '' },
    php:        { type: String, default: '' },
    go:         { type: String, default: '' },
    rust:       { type: String, default: '' },
    swift:      { type: String, default: '' },
    kotlin:     { type: String, default: '' },
    ruby:       { type: String, default: '' },
    sql:        { type: String, default: '' },
    r:          { type: String, default: '' },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type:     String,
      required: [true, 'Title is required'],
      trim:     true,
    },

    slug: {
      type:     String,
      required: true,
      unique:   true,
      lowercase: true,
    },

    description: {
      type:     String,
      required: [true, 'Description is required'],
    },

    // Legacy: Single starter code for backward compatibility
    starterCode: {
      type:    String,
      default: '',
    },

    // NEW: Multi-language starter code templates
    starterCodes: {
      type: starterCodeSchema,
      default: {},
    },

    // NEW: Multi-language solutions (for reference/testing)
    solutions: {
      type: solutionSchema,
      default: {},
    },

    // NEW: Array of supported languages for this challenge
    supportedLanguages: {
      type:    [String],
      enum:    ['javascript', 'python', 'cpp', 'java', 'c', 'csharp', 'typescript', 'php', 'go', 'rust', 'swift', 'kotlin', 'ruby', 'sql', 'r'],
      default: ['javascript'],
    },

    // The function signature / constraints shown alongside the problem
    constraints: {
      type:    String,
      default: '',
    },

    difficulty: {
      type:    String,
      enum:    ['easy', 'medium', 'hard'],
      default: 'easy',
    },

    category: {
      type:    String,
      enum:    ['javascript', 'python', 'cpp', 'java', 'c', 'csharp', 'typescript', 'php', 'go', 'rust', 'swift', 'kotlin', 'ruby', 'sql', 'r', 'algorithm', 'html-css'],
      default: 'javascript',
    },

    // NEW: Execution type determines how code is evaluated
    executionType: {
      type:    String,
      enum:    ['judge0', 'custom', 'html-css', 'sql'],
      default: 'judge0',
    },

    // Server-side test cases — never returned raw to the client
    testCases: [testCaseSchema],

    xpReward: {
      type:    Number,
      default: 50,
      min:     10,
    },

    // Estimated time to complete (for UI display)
    estimatedMinutes: {
      type:    Number,
      default: 10,
    },

    isActive: {
      type:    Boolean,
      default: true,
    },

    // How many players have attempted / solved this challenge
    attemptCount: { type: Number, default: 0 },
    solvedCount:  { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ── Indexes ───────────────────────────────────────────────────
challengeSchema.index({ difficulty: 1, isActive: 1 });
challengeSchema.index({ category: 1, isActive: 1 });

// ── Safe public view — strips hidden test cases ───────────────
challengeSchema.methods.toPublicJSON = function (language = 'javascript') {
  // Get starter code for requested language, fallback to default
  const starterCode = this.starterCodes?.[language] || this.starterCode || '';
  
  return {
    id:                   this._id,
    title:                this.title,
    slug:                 this.slug,
    description:          this.description,
    starterCode:          starterCode,  // Language-specific starter code
    constraints:          this.constraints,
    difficulty:           this.difficulty,
    category:             this.category,
    supportedLanguages:   this.supportedLanguages,  // NEW: Available languages
    executionType:        this.executionType,      // NEW: How code is evaluated
    xpReward:             this.xpReward,
    estimatedMinutes:     this.estimatedMinutes,
    attemptCount:         this.attemptCount,
    solvedCount:          this.solvedCount,
    // Only expose non-hidden test case descriptions (no expected values)
    testCaseCount:        this.testCases.length,
    visibleTests:         this.testCases
      .filter(t => !t.isHidden)
      .map(t => ({ description: t.description, input: t.input })),
  };
};

export const Challenge = mongoose.model('Challenge', challengeSchema);