import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('[db] Connected to MongoDB (MONGODB_URI)');
    return;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI is required in production. See server/.env.example');
  }
  // Zero-setup development fallback: local MongoDB binary with an on-disk
  // data path inside the project (server/data/db), so data persists across
  // restarts and the seed scripts share the same database as the server.
  // NOTE: only one mongod may use this path at a time -- stop the dev
  // server before running seed:admin.
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = path.resolve('data/db');
  fs.mkdirSync(dbPath, { recursive: true });
  memoryServer = await MongoMemoryServer.create({ instance: { dbPath } });
  await mongoose.connect(memoryServer.getUri());
  console.log(`[db] MONGODB_URI not set -- using local persistent dev MongoDB (${dbPath}). Set MONGODB_URI (Atlas) for production.`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
