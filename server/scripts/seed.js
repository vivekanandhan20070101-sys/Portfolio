import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDefaults } from '../services/seedDefaults.js';

await connectDB();
await seedDefaults();
console.log('[seed] Default profile, skills and projects ensured (idempotent).');
await disconnectDB();
