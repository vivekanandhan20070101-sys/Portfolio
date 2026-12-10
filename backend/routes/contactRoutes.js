import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as pub from '../controllers/publicController.js';
import * as adm from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many messages. Please try again later.' },
});

// Public submission (validated + honeypot + rate-limited in controller)
router.post('/contact', contactLimiter, pub.submitContact);

// Admin inbox (authentication required)
router.get('/admin/messages', requireAuth, adm.listMessages);
router.patch('/admin/messages/:id', requireAuth, adm.updateMessage);
router.delete('/admin/messages/:id', requireAuth, adm.deleteMessage);

export default router;
