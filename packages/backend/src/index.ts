import dotenv from 'dotenv';
import { join } from 'path';
import { initDatabase } from './db/index';
import { createApp } from './app';

// Load environment variables
dotenv.config({ path: join(__dirname, '../../.env') });

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';
const DATABASE_PATH = process.env.DATABASE_PATH || join(__dirname, '../data/council.db');

async function start() {
  try {
    // Initialize database
    initDatabase(DATABASE_PATH);

    // Create and start Fastify app
    const app = await createApp();

    await app.listen({ port: PORT, host: HOST });

    console.log(`✓ Backend server running on http://localhost:${PORT}`);
    console.log(`✓ API endpoints available at http://localhost:${PORT}/api`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
