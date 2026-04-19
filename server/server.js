// server/server.js  ← lives at ROOT of /server, NOT inside /src

// Step 1: load env FIRST — before any other import reads process.env
import { createRequire } from 'module';
import { fileURLToPath }  from 'url';
import path               from 'path';
import dotenv             from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV       = process.env.NODE_ENV || 'development';
const envPath   = path.resolve(__dirname, `.env.${ENV}`);

// Load and assign env variables
try {
  const result = dotenv.config({ path: envPath });
  if (result.parsed) {
    Object.keys(result.parsed).forEach(key => {
      process.env[key] = result.parsed[key];
    });
  }
} catch (error) {
  console.error('Failed to load .env file:', error);
}

// Step 2: now safe to import everything else
import http          from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './src/app.js';
import { connectDB } from './src/config/db.js';
import { registerSocketHandlers } from './src/socket/socketManager.js';
import { socketAuth } from './src/socket/middleware/socketAuth.js';
import { logger }    from './src/utils/logger.js';

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const bootstrap = async () => {
  await connectDB();

  const app        = createApp();
  const httpServer = http.createServer(app);

  // Initialize Socket.IO (Phase 5: Multiplayer)
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: CLIENT_URL,
      credentials: true,
    },
  });

  // Socket.IO auth middleware
  io.use(socketAuth);

  // Register socket event handlers
  registerSocketHandlers(io);

  httpServer.listen(PORT, () => {
    logger.info(`Server running`, {
      env:  ENV,
      port: PORT,
      url:  `http://localhost:${PORT}`,
    });
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down`);
    io.close();
    httpServer.close(async () => {
      const mongoose = (await import('mongoose')).default;
      await mongoose.connection.close();
      logger.info('Closed DB connection');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
};

bootstrap();