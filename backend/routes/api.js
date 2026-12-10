import { Router } from 'express';
import publicRoutes from './publicRoutes.js';
import certificateRoutes from './certificateRoutes.js';
import projectRoutes from './projectRoutes.js';
import contactRoutes from './contactRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();
router.use(publicRoutes);
router.use(certificateRoutes);
router.use(projectRoutes);
router.use(contactRoutes);
router.use(analyticsRoutes);
router.use(adminRoutes);

export default router;
