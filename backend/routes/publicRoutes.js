import { Router } from 'express';
import * as pub from '../controllers/publicController.js';

const router = Router();

// Public profile / skills / resume endpoints
router.get('/health', (_req, res) => res.json({ ok: true, service: 'portfolio-api' }));
router.get('/profile', pub.getProfile);
router.get('/skills', pub.getSkills);
router.get('/resume', pub.getResumeMeta);
router.get('/resume/download', pub.downloadResume);

export default router;
