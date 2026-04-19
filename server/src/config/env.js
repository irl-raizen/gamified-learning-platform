// server/src/config/env.js
// env is already loaded by server.js before this runs.
// This file just validates and exports the values cleanly.

const ENV = process.env.NODE_ENV || 'development';

// Provide fallbacks for testing
export const env = {
  NODE_ENV:           ENV,
  PORT:               process.env.PORT              || 5000,
  MONGO_URI:          process.env.MONGO_URI        || 'mongodb://vishal123:Test1234@ac-f5pcha7-shard-00-00.ptsdwug.mongodb.net:27017,ac-f5pcha7-shard-00-01.ptsdwug.mongodb.net:27017,ac-f5pcha7-shard-00-02.ptsdwug.mongodb.net:27017/?ssl=true&replicaSet=atlas-7ryw0f-shard-0&authSource=admin&appName=Cluster0',
  JWT_SECRET:         process.env.JWT_SECRET       || 'dev_jwt_secret_replace_in_prod_12345',
  JWT_EXPIRES_IN:     process.env.JWT_EXPIRES_IN    || '7d',
  CLIENT_URL:         process.env.CLIENT_URL        || 'http://localhost:5175',
  SOCKET_CORS_ORIGIN: process.env.SOCKET_CORS_ORIGIN || process.env.CLIENT_URL || 'http://localhost:5175',
  IS_PROD:            ENV === 'production',
  IS_DEV:             ENV === 'development',
};