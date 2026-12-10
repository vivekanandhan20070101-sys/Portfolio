import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as adm from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';
import { resumeUpload, projectImageUpload, handleUploadError } from '../middleware/upload.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
});

// Auth session
router.post('/admin/login', loginLimiter, adm.login);
router.post('/admin/logout', adm.logout);
router.get('/admin/me', requireAuth, adm.me);
router.get('/admin/stats', requireAuth, adm.stats);

// Skills management
router.get('/admin/skills', requireAuth, adm.listSkillsAdmin);
router.post('/admin/skills', requireAuth, adm.createSkill);
router.put('/admin/skills/:id', requireAuth, adm.updateSkill);
router.delete('/admin/skills/:id', requireAuth, adm.deleteSkill);

// Profile + photo
router.put('/admin/profile', requireAuth, projectImageUpload.single('photo'), handleUploadError, adm.updateProfile);

// Resume replacement
router.post('/admin/resume', requireAuth, resumeUpload.single('file'), handleUploadError, adm.uploadResumeAdmin);

export default router;
