import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/index.js';

/**
 * One-time first-admin setup. Reads ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD
 * from server/.env -- credentials never live in frontend code, and this
 * script refuses to create a second admin or overwrite an existing one.
 * Usage:  npm run seed:admin
 */
const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const name = (process.env.ADMIN_NAME || 'Admin').trim();

if (password === 'change-me-before-seeding' || password.length < 10) {
  console.error('[seed:admin] Set a strong ADMIN_PASSWORD (10+ characters) in server/.env first.');
  process.exit(1);
}
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('[seed:admin] Set a valid ADMIN_EMAIL in server/.env first.');
  process.exit(1);
}

await connectDB();
const existing = await Admin.findOne({ email });
if (existing) {
  console.log(`[seed:admin] Admin ${email} already exists -- nothing to do.`);
} else {
  const count = await Admin.countDocuments();
  if (count > 0) {
    console.error('[seed:admin] An admin already exists. Refusing to create another via setup script.');
    await disconnectDB();
    process.exit(1);
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({ name, email, passwordHash });
  console.log(`[seed:admin] Admin created for ${email}. You can now remove ADMIN_PASSWORD from .env.`);
}
// Give WiredTiger a moment to flush before the dev mongod is stopped.
await new Promise(r => setTimeout(r, 1500));
await disconnectDB();
