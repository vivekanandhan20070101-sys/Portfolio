import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import api from './routes/api.js';

const app = express();
const isProd = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(s => s.trim()),
  credentials: true,
}));
app.use(express.json({ limit: '256kb' }));
app.use(cookieParser());
// Public visitors must always see the latest admin-managed content.
app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 240, standardHeaders: true, legacyHeaders: false }));

// Secure local file storage (references live in MongoDB, files never do).
const uploadsDir = path.resolve('uploads');
for (const d of ['certificates', 'resume', 'projects']) fs.mkdirSync(path.join(uploadsDir, d), { recursive: true });
app.use('/uploads', express.static(uploadsDir, { index: false, dotfiles: 'deny' }));

app.use('/api', api);
app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
  const status = err.status || 500;
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
});

export default app;
