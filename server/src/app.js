// src/app.js
// Express application factory.
// Deliberately separated from server.js so the app can be imported
// in tests without starting an HTTP server.

import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { registerRoutes } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';

export const createApp = () => {
  const app = express();

  // ── Core middleware ────────────────────────────────────────────
  app.use(cors({
    origin:      env.CLIENT_URL,
    credentials: true,
  }));

  app.use(express.json({ limit: '10kb' }));   // reject suspiciously large bodies
  app.use(express.urlencoded({ extended: false }));

  // Log every request before it hits a route
  app.use(requestLogger);

  // ── Routes ────────────────────────────────────────────────────
  registerRoutes(app);

  // ── Global error handler (must be last) ───────────────────────
  app.use(errorHandler);

  return app;
};