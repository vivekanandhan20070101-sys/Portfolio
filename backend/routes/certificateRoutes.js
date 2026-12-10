import { Router } from 'express';
import * as pub from '../controllers/publicController.js';
import * as adm from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';
import { certUpload, handleUploadError } from '../middleware/upload.js';

const router = Router();
const certFiles = (req, res, next) =>
  certUpload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }])(req, res, next);

// Public (published certificates only)
router.get('/certificates', pub.listCertificates);
router.get('/certificates/categories', pub.certificateCategories);
router.get('/certificates/issuers', pub.certificateIssuers);
router.get('/certificates/years', pub.certificateYears);
router.get('/certificates/:id', pub.getCertificate);

// Admin (authentication required)
router.get('/admin/certificates', requireAuth, adm.listCertificatesAdmin);
router.post('/admin/certificates', requireAuth, certFiles, handleUploadError, adm.createCertificate);
router.put('/admin/certificates/:id', requireAuth, certFiles, handleUploadError, adm.updateCertificate);
router.delete('/admin/certificates/:id', requireAuth, adm.deleteCertificate);

export default router;
