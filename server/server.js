import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDefaults, ensureBootstrapAdmin } from './services/seedDefaults.js';

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change-me-to-a-long-random-secret') {
    console.warn('[warn] JWT_SECRET is not set to a strong value. Set it in server/.env');
  }
  await connectDB();
  await seedDefaults();
  await ensureBootstrapAdmin();
  app.listen(PORT, () => console.log(`[server] Portfolio API listening on http://localhost:${PORT}`));
}

start().catch(err => { console.error('[server] Failed to start:', err.message); process.exit(1); });
