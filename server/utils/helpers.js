import fs from 'node:fs/promises';
import path from 'node:path';

export const slugify = (s = '') =>
  s.toString().toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';

export const escapeRegex = (s = '') => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const cleanStr = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const cleanArr = (v, maxItems = 30, maxLen = 120) => {
  let arr = v;
  if (typeof v === 'string') {
    const t = v.trim();
    // Admin forms may send JSON arrays ("[\"a\",\"b\"]") -- parse those properly
    // instead of splitting on commas and keeping brackets/quotes.
    if (t.startsWith('[')) {
      try { arr = JSON.parse(t); } catch { arr = v.split(','); }
    } else {
      arr = v.split(',');
    }
  }
  return (Array.isArray(arr) ? arr : [])
    .map(x => String(x).replace(/^[\s\[\]"']+|[\s\[\]"']+$/g, '').trim().slice(0, maxLen))
    .filter(Boolean).slice(0, maxItems);
};

const URL_RE = /^https?:\/\/[^\s]+$/i;
export const cleanUrl = (v = '') => {
  const s = cleanStr(v, 1000);
  return s && URL_RE.test(s) ? s : '';
};

export async function unlinkQuiet(filePath) {
  if (!filePath) return;
  try { await fs.unlink(filePath); } catch { /* already gone */ }
}

/** Map a stored "/uploads/..." reference back to an absolute path inside server/uploads. */
export function uploadsPathFromUrl(url = '') {
  if (!url.startsWith('/uploads/')) return null;
  const root = path.resolve('uploads');
  const abs = path.resolve(root, url.slice('/uploads/'.length));
  return abs.startsWith(root) ? abs : null;
}

/** Verify magic bytes of an uploaded file (defeats extension spoofing). */
export async function sniffKind(filePath) {
  const fh = await fs.open(filePath, 'r');
  try {
    const buf = Buffer.alloc(8);
    const { bytesRead } = await fh.read(buf, 0, 8, 0);
    const b = buf.subarray(0, bytesRead);
    if (bytesRead >= 5 && b.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
    if (bytesRead >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
    if (bytesRead >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
    if (bytesRead >= 12 && b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
    return null;
  } finally { await fh.close(); }
}

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
