import jwt from 'jsonwebtoken';
import { Admin } from '../models/index.js';

export const COOKIE_NAME = 'portfolio_admin_token';

export function signToken(admin) {
  return jwt.sign({ sub: String(admin._id), email: admin.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export function cookieOptions() {
  const prod = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    // Production frontend (GitHub Pages) and API (Render) are cross-site,
    // so Lax cookies would be withheld on fetch/XHR. None+Secure is required.
    sameSite: prod ? 'none' : 'lax',
    secure: prod,
    path: '/',
  };
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME]
      || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);
    if (!token) return res.status(401).json({ error: 'Authentication required' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub).select('_id name email');
    if (!admin) return res.status(401).json({ error: 'Admin no longer exists' });
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}
