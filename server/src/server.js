// server.js
// Entry point — imports env first (before anything else reads process.env),
// then boots Express and (later) Socket.IO on the same http.Server.

import './src/config/env.js';           // load .env.{NODE_ENV} immediately
import http from 'http';
import { createApp } from './src/app.js';
import { connectDB } from './src/config/db.js';
import { logger } from './src/utils/logger.js';
import { env } from './src/config/env.js';

const bootstrap = async () => {
  // 1. Connect to MongoDB before accepting any traffic
  await connectDB();

  // 2. Build the Express app
  const app = createApp();

  // 3. Wrap in http.Server so Socket.IO can share the same port (Phase 5)
  const httpServer = http.createServer(app);

  // 4. Start listening
  httpServer.listen(env.PORT, () => {
    logger.info(`Server running`, {
      env:  env.NODE_ENV,
      port: env.PORT,
      url:  `http://localhost:${env.PORT}`,
    });
  });

  // 5. Graceful shutdown — close DB and server cleanly on termination signals
  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    httpServer.close(async () => {
      const mongoose = (await import('mongoose')).default;
      await mongoose.connection.close();
      logger.info('Server and DB connection closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
};

bootstrap();