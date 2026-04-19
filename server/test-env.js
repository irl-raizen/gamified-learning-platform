import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV = 'development';
const envPath = path.resolve(__dirname, `.env.${ENV}`);

console.log('Loading from:', envPath);
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('Error loading .env:', result.error);
} else {
  console.log('Parsed keys:', Object.keys(result.parsed || {}));
  console.log('MONGO_URI set:', !!process.env.MONGO_URI);
  console.log('JWT_SECRET set:', !!process.env.JWT_SECRET);
  console.log('CLIENT_URL set:', !!process.env.CLIENT_URL);
}
