import { Router } from 'express';
import * as pub from '../controllers/publicController.js';
import * as adm from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';
import { projectImageUpload, handleUploadError } from '../middleware/upload.js';

const router = Router();

// Public (published projects only)
router.get('/projects', pub.getProjects);
router.get('/projects/:key', pub.getProject);

// Admin (authentication required)
router.get('/admin/projects', requireAuth, adm.listProjectsAdmin);
router.post('/admin/projects', requireAuth, projectImageUpload.single('image'), handleUploadError, adm.createProject);
router.put('/admin/projects/:id', requireAuth, projectImageUpload.single('image'), handleUploadError, adm.updateProject);
router.delete('/admin/projects/:id', requireAuth, adm.deleteProject);

export default router;
