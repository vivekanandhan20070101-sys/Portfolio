/**
 * End-to-end smoke test (Phase 10). Runs the real Express app in-process
 * against in-memory MongoDB, then exercises: public profile/skills/projects,
 * contact form (+ validation + honeypot), admin seeding/login/protection,
 * certificate upload -> draft -> publish -> public search/filter, resume
 * upload/download, and the admin message inbox.
 * Run: npm test
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(serverDir);
process.env.NODE_ENV = 'development';
process.env.JWT_SECRET = 'smoke-test-secret';
delete process.env.MONGODB_URI;

let failures = 0;
const check = (name, cond, extra = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ` -- ${extra}` : ''}`);
  if (!cond) failures++;
};

const { connectDB, disconnectDB } = await import('../config/db.js');
const { seedDefaults } = await import('../services/seedDefaults.js');
const { Admin, Certificate, ContactMessage, Resume } = await import('../models/index.js');
const bcrypt = (await import('bcryptjs')).default;
const app = (await import('../app.js')).default;

await connectDB();
await seedDefaults();
// Deterministic start even on the persistent dev DB: clear test-owned data.
await Promise.all([
  Certificate.deleteMany({}),
  ContactMessage.deleteMany({}),
  Resume.deleteMany({}),
  Admin.deleteOne({ email: 'smoke-admin@example.com' }),
]);
const server = app.listen(0);
const BASE = `http://127.0.0.1:${server.address().port}`;
console.log(`[test] API on ${BASE}`);

const j = async (url, opts = {}) => {
  const r = await fetch(`${BASE}${url}`, opts);
  const t = await r.text();
  let d; try { d = JSON.parse(t); } catch { d = t; }
  return { status: r.status, body: d, headers: r.headers };
};
const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

try {
  let r = await j('/api/health');
  check('GET /api/health', r.status === 200 && r.body.ok === true);

  r = await j('/api/profile');
  check('profile is Vivekanandhan S. with real links', r.status === 200 && r.body.name === 'Vivekanandhan S.' && r.body.githubUrl.includes('github.com') && r.body.college === 'Nandha College of Technology');

  r = await j('/api/skills');
  const cats = [...new Set(r.body.map(s => s.category))];
  check('skills seeded across categories (Java/Python/React present)', r.status === 200 && ['Java', 'Python', 'React.js', 'MongoDB'].every(n => r.body.some(s => s.name === n)) && cats.length >= 5);

  r = await j('/api/projects');
  check('3 known projects seeded, no invented links', r.status === 200 && r.body.length === 3 && r.body.every(p => !p.githubUrl && !p.liveUrl));

  const iot = r.body.find(p => p.title.includes('Landslide'));
  r = await j(`/api/projects/${iot.slug}`);
  check('project detail flags educational prototype', r.status === 200 && r.body.longDescription.includes('NOT a certified'));

  r = await j('/api/certificates');
  check('certificate catalog starts empty (nothing invented)', r.status === 200 && r.body.total === 0);

  r = await j('/api/admin/certificates');
  check('admin routes reject anonymous (401)', r.status === 401);

  // --- Admin: created directly (same flow as scripts/seedAdmin.js) ---
  const passwordHash = await bcrypt.hash('smoke-admin-password-123', 12);
  await Admin.create({ name: 'Smoke Admin', email: 'smoke-admin@example.com', passwordHash });

  r = await j('/api/admin/login', json('POST', { email: 'smoke-admin@example.com', password: 'wrong' }));
  check('login rejects wrong password', r.status === 401);

  r = await j('/api/admin/login', json('POST', { email: 'smoke-admin@example.com', password: 'smoke-admin-password-123' }));
  const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
  check('login sets httpOnly session cookie', r.status === 200 && cookie.startsWith('portfolio_admin_token='));
  const auth = { headers: { Cookie: cookie } };

  r = await j('/api/admin/me', auth);
  check('GET /api/admin/me with session', r.status === 200 && r.body.admin.email === 'smoke-admin@example.com');

  r = await j('/api/admin/stats', auth);
  check('GET /api/admin/stats', r.status === 200 && r.body.projects === 3);

  // --- Certificates: upload image cert as draft, publish, verify publicly ---
  const PNG_1x1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
  const fd = new FormData();
  fd.append('title', 'Java Programming Certificate');
  fd.append('issuer', 'Test Institute');
  fd.append('category', 'Java');
  fd.append('issueDate', '2025-06-15');
  fd.append('credentialId', 'TEST-CRED-001');
  fd.append('verificationStatus', 'Verified');
  fd.append('isPublished', 'false');
  fd.append('file', new Blob([PNG_1x1], { type: 'image/png' }), 'cert.png');

  r = await j('/api/admin/certificates', { method: 'POST', headers: auth.headers, body: fd });
  check('admin uploads certificate (draft)', r.status === 201 && r.body.isPublished === false, JSON.stringify(r.body).slice(0, 160));
  const certId = r.body._id;

  r = await j('/api/certificates');
  check('draft certificate is NOT public', r.status === 200 && r.body.total === 0);

  // Publish via PUT (same payload, isPublished=true, no new file)
  const fd2 = new FormData();
  for (const [k, v] of [['title', 'Java Programming Certificate'], ['issuer', 'Test Institute'], ['category', 'Java'], ['issueDate', '2025-06-15'], ['credentialId', 'TEST-CRED-001'], ['verificationStatus', 'Verified'], ['isPublished', 'true'], ['allowDownload', 'true']]) fd2.append(k, v);
  r = await j(`/api/admin/certificates/${certId}`, { method: 'PUT', headers: auth.headers, body: fd2 });
  check('admin publishes certificate', r.status === 200 && r.body.isPublished === true);

  r = await j('/api/certificates?search=TEST-CRED-001');
  check('public search by credential ID', r.status === 200 && r.body.total === 1);

  r = await j('/api/certificates?category=Java&year=2025');
  check('public filter by category + year', r.status === 200 && r.body.total === 1);

  r = await j('/api/certificates/categories');
  check('dynamic categories include Java only', r.status === 200 && r.body.length === 1 && r.body[0] === 'Java');

  r = await j(`/api/certificates/${certId}`);
  check('public certificate detail', r.status === 200 && r.body.verificationStatus === 'Verified');

  // Malicious upload rejected (fake PDF magic bytes)
  const bad = new FormData();
  bad.append('title', 'Fake'); bad.append('issuer', 'Fake');
  bad.append('file', new Blob(['not a pdf at all'], { type: 'application/pdf' }), 'fake.pdf');
  r = await j('/api/admin/certificates', { method: 'POST', headers: auth.headers, body: bad });
  check('spoofed PDF upload rejected (400)', r.status === 400);

  // --- Resume flow ---
  r = await j('/api/resume');
  check('resume absent before upload', r.status === 200 && r.body.exists === false);
  const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const rfd = new FormData();
  rfd.append('file', new Blob([pdfBytes], { type: 'application/pdf' }), 'Vivekanandhan-Resume.pdf');
  r = await j('/api/admin/resume', { method: 'POST', headers: auth.headers, body: rfd });
  check('admin uploads resume PDF', r.status === 200 && r.body.resume?.originalName === 'Vivekanandhan-Resume.pdf');
  r = await j('/api/resume');
  check('resume now exists publicly', r.status === 200 && r.body.exists === true);
  const dl = await fetch(`${BASE}/api/resume/download`);
  check('resume download serves the PDF', dl.status === 200 && (await dl.text()).startsWith('%PDF-'));

  // --- Contact flow ---
  r = await j('/api/contact', json('POST', { name: 'Test Visitor', email: 'visitor@example.com', subject: 'Hello', message: 'This is a smoke-test message.' }));
  check('contact form stores message (201)', r.status === 201);
  r = await j('/api/contact', json('POST', { name: 'x', email: 'bad', message: 'short' }));
  check('contact form validation (400)', r.status === 400);
  r = await j('/api/contact', json('POST', { name: 'Bot', email: 'bot@example.com', message: 'spammy spam message here', website: 'http://spam.example' }));
  check('contact honeypot drops bots (202)', r.status === 202);
  r = await j('/api/admin/messages', auth);
  check('admin inbox shows the real message (not the bot)', r.status === 200 && r.body.length === 1 && r.body[0].email === 'visitor@example.com');

  // --- Cleanup flow ---
  r = await j(`/api/admin/certificates/${certId}`, { method: 'DELETE', headers: auth.headers });
  check('admin deletes certificate', r.status === 200);
  r = await j('/api/certificates');
  check('catalog empty again after delete', r.status === 200 && r.body.total === 0);
} catch (err) {
  console.error('[test] crashed:', err);
  failures++;
} finally {
  // Cleanup so repeated runs against the persistent dev DB stay green.
  try {
    await Promise.all([
      Certificate.deleteMany({}),
      ContactMessage.deleteMany({ email: 'visitor@example.com' }),
      Admin.deleteOne({ email: 'smoke-admin@example.com' }),
    ]);
  } catch { /* best effort */ }
  server.close();
  await new Promise(r => setTimeout(r, 1200)); // let WiredTiger flush before mongod stops
  await disconnectDB();
}

console.log(failures === 0 ? '\nALL SMOKE TESTS PASSED' : `\n${failures} FAILURE(S)`);
process.exit(failures ? 1 : 0);
