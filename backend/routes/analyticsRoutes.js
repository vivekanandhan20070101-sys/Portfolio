import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as pub from '../controllers/publicController.js';

const router = Router();
const pageviewLimiter = rateLimit({
  windowMs: 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many analytics events.' },
});

// First-party pageview beacon (see js/analytics.js on the frontend)
router.post('/analytics/pageview', pageviewLimiter, pub.recordPageview);

export default router;
