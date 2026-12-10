import { Profile, Project, Skill, Certificate, Resume, ContactMessage, Visitor } from '../models/index.js';
import { asyncHandler, escapeRegex, cleanStr, HttpError, uploadsPathFromUrl } from '../utils/helpers.js';
import fs from 'node:fs';
import crypto from 'node:crypto';

export const getProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne().lean();
  res.json(profile || {});
});

export const getSkills = asyncHandler(async (_req, res) => {
  const skills = await Skill.find().sort({ category: 1, order: 1, name: 1 }).lean();
  res.json(skills);
});

export const getProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find({ isPublished: true }).sort({ order: 1, createdAt: -1 }).lean();
  res.json(projects);
});

export const getProject = asyncHandler(async (req, res) => {
  const key = req.params.key;
  const project = await Project.findOne({
    isPublished: true,
    $or: [{ slug: key }, ...(key.match(/^[a-f\d]{24}$/i) ? [{ _id: key }] : [])],
  }).lean();
  if (!project) throw new HttpError(404, 'Project not found');
  res.json(project);
});

const CERT_SORTS = {
  newest: { issueDate: -1, createdAt: -1 },
  oldest: { issueDate: 1, createdAt: 1 },
  alphabetical: { title: 1 },
};

export const listCertificates = asyncHandler(async (req, res) => {
  const q = req.query;
  const filter = { isPublished: true };
  const rx = v => new RegExp(escapeRegex(String(v)), 'i');

  if (q.search) {
    const r = rx(q.search);
    filter.$or = [
      { title: r }, { issuer: r }, { category: r }, { credentialId: r },
      ...(q.search.match(/^\d{4}$/) ? [{ $expr: { $eq: [{ $year: '$issueDate' }, Number(q.search)] } }] : []),
    ];
  }
  if (q.category) filter.category = q.category;
  if (q.issuer) filter.issuer = q.issuer;
  if (q.status) filter.verificationStatus = q.status;
  if (q.year?.match(/^\d{4}$/)) {
    const y = Number(q.year);
    filter.issueDate = { $gte: new Date(`${y}-01-01`), $lt: new Date(`${y + 1}-01-01`) };
  }

  const page = Math.max(1, parseInt(q.page || '1', 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(q.limit || '12', 10) || 12));
  const sort = CERT_SORTS[q.sort] || CERT_SORTS.newest;

  const [data, total] = await Promise.all([
    Certificate.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Certificate.countDocuments(filter),
  ]);
  res.json({ data, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

const distinctPublished = field => asyncHandler(async (_req, res) => {
  const values = await Certificate.distinct(field, { isPublished: true });
  res.json(values.filter(Boolean).sort((a, b) => String(a).localeCompare(String(b))));
});

export const certificateCategories = distinctPublished('category');
export const certificateIssuers = distinctPublished('issuer');

export const certificateYears = asyncHandler(async (_req, res) => {
  const years = await Certificate.aggregate([
    { $match: { isPublished: true, issueDate: { $ne: null } } },
    { $group: { _id: { $year: '$issueDate' } } },
    { $sort: { _id: -1 } },
  ]);
  res.json(years.map(y => y._id));
});

export const getCertificate = asyncHandler(async (req, res) => {
  if (!req.params.id.match(/^[a-f\d]{24}$/i)) throw new HttpError(404, 'Certificate not found');
  const cert = await Certificate.findOne({ _id: req.params.id, isPublished: true }).lean();
  if (!cert) throw new HttpError(404, 'Certificate not found');
  res.json(cert);
});

export const getResumeMeta = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne().sort({ createdAt: -1 }).lean();
  if (!resume?.url) return res.json({ exists: false });
  res.json({ exists: true, filename: resume.originalName, size: resume.size, updatedAt: resume.updatedAt });
});

export const downloadResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne().sort({ createdAt: -1 }).lean();
  if (!resume?.url) throw new HttpError(404, 'No resume has been uploaded yet');
  if (/^https?:\/\//i.test(resume.url)) return res.redirect(resume.url); // Cloudinary URL
  const abs = uploadsPathFromUrl(resume.url);
  if (!abs || !fs.existsSync(abs)) throw new HttpError(404, 'No resume has been uploaded yet');
  res.download(abs, resume.originalName || 'Vivekanandhan-S-Resume.pdf');
});

export const recordPageview = asyncHandler(async (req, res) => {
  const path = cleanStr(req.body?.path, 200);
  if (!path.startsWith('/')) throw new HttpError(400, 'A valid path is required');
  const rawIp = String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim();
  const ipHash = rawIp
    ? crypto.createHash('sha256').update(rawIp + (process.env.JWT_SECRET || 'portfolio')).digest('hex').slice(0, 32)
    : '';
  await Visitor.create({
    path,
    referrer: cleanStr(req.body?.referrer, 500),
    userAgent: cleanStr(req.headers['user-agent'], 300),
    ipHash,
  });
  res.status(201).json({ ok: true });
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const submitContact = asyncHandler(async (req, res) => {
  // Honeypot: bots fill the hidden "website" field; humans never see it.
  if (cleanStr(req.body?.website)) return res.status(202).json({ ok: true, message: 'Message received. Thank you!' });

  const name = cleanStr(req.body?.name, 120);
  const email = cleanStr(req.body?.email, 160).toLowerCase();
  const subject = cleanStr(req.body?.subject, 200);
  const message = cleanStr(req.body?.message, 5000);

  if (name.length < 2) throw new HttpError(400, 'Please enter your name');
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Please enter a valid email address');
  if (message.length < 10) throw new HttpError(400, 'Please write a message of at least 10 characters');

  await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ ok: true, message: 'Message received. Thank you! I will get back to you soon.' });
});
