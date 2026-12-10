import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

const ROOT = path.resolve('uploads');
for (const d of ['certificates', 'resume', 'projects'])
  fs.mkdirSync(path.join(ROOT, d), { recursive: true });

const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp'];
export const isImageName = n => IMAGE_EXT.includes(path.extname(n).toLowerCase());
export const isPdfName = n => path.extname(n).toLowerCase() === '.pdf';

function makeStorage(subdir) {
  return multer.diskStorage({
    destination: path.join(ROOT, subdir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`);
    },
  });
}

function fileFilter(allowed) {
  return (_req, file, cb) => {
    const okName = allowed === 'pdf' ? isPdfName(file.originalname) : isImageName(file.originalname);
    const okMime = allowed === 'pdf'
      ? file.mimetype === 'application/pdf'
      : ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype);
    if (okName && okMime) cb(null, true);
    else cb(Object.assign(new Error(`Unsupported file type: ${file.originalname}`), { status: 400 }));
  };
}

export const MAX_CERT_MB = 10;
export const MAX_RESUME_MB = 5;

/** Certificate file (PDF or image), single field "file". */
export const certUpload = multer({
  storage: makeStorage('certificates'),
  limits: { fileSize: MAX_CERT_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ok = (isPdfName(file.originalname) && file.mimetype === 'application/pdf')
      || (isImageName(file.originalname) && ['image/png', 'image/jpeg', 'image/webp'].includes(file.mimetype));
    if (ok) cb(null, true);
    else cb(Object.assign(new Error('Only PDF, PNG, JPG or WEBP files are allowed'), { status: 400 }));
  },
});

/** Certificate thumbnail image, field "thumbnail". */
export const thumbUpload = multer({
  storage: makeStorage('certificates'),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: fileFilter('image'),
});

/** Resume PDF, field "file". */
export const resumeUpload = multer({
  storage: makeStorage('resume'),
  limits: { fileSize: MAX_RESUME_MB * 1024 * 1024, files: 1 },
  fileFilter: fileFilter('pdf'),
});

/** Project cover image, field "image". */
export const projectImageUpload = multer({
  storage: makeStorage('projects'),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: fileFilter('image'),
});

export const publicUrl = (subdir, filename) => `/uploads/${subdir}/${path.basename(filename)}`;

export function handleUploadError(err, _req, res, next) {
  if (!err) return next();
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : `Upload error: ${err.message}` });
  }
  return res.status(err.status || 400).json({ error: err.message || 'Upload failed' });
}
