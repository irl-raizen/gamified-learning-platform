// src/config/db.js
// Connects to MongoDB via Mongoose.
// Called once at server startup — not imported by route handlers.

import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      // These suppress deprecation warnings in Mongoose 7+
      serverSelectionTimeoutMS: 5000,  // fail fast if Mongo unreachable
    });

    logger.info('MongoDB connected', {
      host: conn.connection.host,
      db:   conn.connection.name,
    });

    // Log if connection drops after initial connect
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error', { error: err.message });
    });

  } catch (err) {
    logger.error('MongoDB initial connection failed', { error: err.message });
    process.exit(1); // Cannot run without a DB
  }
};