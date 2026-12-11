import fs from 'node:fs/promises';
import path from 'node:path';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { isPdfName } from '../middleware/upload.js';
import { unlinkQuiet, uploadsPathFromUrl } from '../utils/helpers.js';

/**
 * File storage abstraction.
 * - Cloudinary configured (env vars set): uploads go to Cloudinary and the
 *   returned secure_url is stored in MongoDB. Temp multer files are deleted.
 * - Otherwise: files stay on local disk under uploads/<subdir>/ and the
 *   returned /uploads/... path is stored (local-dev fallback).
 */
export async function storeUploadedFile(file, subdir) {
  if (!file) return '';
  if (isCloudinaryConfigured()) {
    const data = await fs.readFile(file.path);
    const isPdf = isPdfName(file.originalname) || file.mimetype === 'application/pdf';
    // Explicit format matters: raw uploads without it get an extensionless
    // URL served as octet-stream, which breaks PDF previews/detection.
    const format = isPdf ? 'pdf' : ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' })[file.mimetype];
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: `portfolio/${subdir}`, resource_type: isPdf ? 'raw' : 'image', ...(format ? { format } : {}) },
        (err, res) => (err ? reject(err) : resolve(res)),
      );
      stream.end(data);
    });
    await unlinkQuiet(file.path);
    return result.secure_url;
  }
  return `/uploads/${subdir}/${path.basename(file.filename)}`;
}

function cloudinaryPublicId(url) {
  const marker = '/upload/';
  const i = url.indexOf(marker);
  if (i === -1) return null;
  let rest = url.slice(i + marker.length);
  const parts = rest.split('/');
  if (parts[0] && /^v\d+$/.test(parts[0])) parts.shift(); // drop version segment
  rest = decodeURIComponent(parts.join('/'));
  return rest.replace(/\.[a-zA-Z0-9]+$/, '');
}

/** Delete a previously stored file by its DB reference (Cloudinary or local). */
export async function removeStored(url) {
  if (!url) return;
  if (url.startsWith('https://res.cloudinary.com/')) {
    if (!isCloudinaryConfigured()) return; // cannot delete without credentials; ignore
    const publicId = cloudinaryPublicId(url);
    if (!publicId) return;
    const resourceType = /\.pdf($|\?)/i.test(url) ? 'raw' : 'image';
    try { await cloudinary.uploader.destroy(publicId, { resource_type: resourceType }); } catch { /* best effort */ }
    return;
  }
  await unlinkQuiet(uploadsPathFromUrl(url));
}
