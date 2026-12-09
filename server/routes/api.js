import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as pub from '../controllers/publicController.js';
import * as adm from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';
import { certUpload, thumbUpload, resumeUpload, projectImageUpload, handleUploadError } from '../middleware/upload.js';

const router = Router();

const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many messages. Please try again later.' } });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many login attempts. Please try again later.' } });

/* Public */
router.get('/health', (_req, res) => res.json({ ok: true, service: 'portfolio-api' }));
router.get('/profile', pub.getProfile);
router.get('/skills', pub.getSkills);
router.get('/projects', pub.getProjects);
router.get('/projects/:key', pub.getProject);
router.get('/certificates/categories', pub.certificateCategories);
router.get('/certificates/issuers', pub.certificateIssuers);
router.get('/certificates/years', pub.certificateYears);
router.get('/certificates', pub.listCertificates);
router.get('/certificates/:id', pub.getCertificate);
router.get('/resume', pub.getResumeMeta);
router.get('/resume/download', pub.downloadResume);
router.post('/contact', contactLimiter, pub.submitContact);

/* Admin auth */
router.post('/admin/login', loginLimiter, adm.login);
router.post('/admin/logout', adm.logout);
router.get('/admin/me', requireAuth, adm.me);
router.get('/admin/stats', requireAuth, adm.stats);

/* Admin: projects */
router.get('/admin/projects', requireAuth, adm.listProjectsAdmin);
router.post('/admin/projects', requireAuth, projectImageUpload.single('image'), handleUploadError, adm.createProject);
router.put('/admin/projects/:id', requireAuth, projectImageUpload.single('image'), handleUploadError, adm.updateProject);
router.delete('/admin/projects/:id', requireAuth, adm.deleteProject);

/* Admin: certificates */
const certFiles = (req, res, next) =>
  certUpload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }])(req, res, next);
router.get('/admin/certificates', requireAuth, adm.listCertificatesAdmin);
router.post('/admin/certificates', requireAuth, certFiles, handleUploadError, adm.createCertificate);
router.put('/admin/certificates/:id', requireAuth, certFiles, handleUploadError, adm.updateCertificate);
router.delete('/admin/certificates/:id', requireAuth, adm.deleteCertificate);

/* Admin: skills / profile / resume / messages */
router.get('/admin/skills', requireAuth, adm.listSkillsAdmin);
router.post('/admin/skills', requireAuth, adm.createSkill);
router.put('/admin/skills/:id', requireAuth, adm.updateSkill);
router.delete('/admin/skills/:id', requireAuth, adm.deleteSkill);
router.put('/admin/profile', requireAuth, projectImageUpload.single('photo'), handleUploadError, adm.updateProfile);
router.post('/admin/resume', requireAuth, resumeUpload.single('file'), handleUploadError, adm.uploadResumeAdmin);
router.get('/admin/messages', requireAuth, adm.listMessages);
router.patch('/admin/messages/:id', requireAuth, adm.updateMessage);
router.delete('/admin/messages/:id', requireAuth, adm.deleteMessage);

export default router;
