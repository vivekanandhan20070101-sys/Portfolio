import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import { Admin, Project, Certificate, Skill, Profile, Resume, ContactMessage, Visitor } from '../models/index.js';
import { signToken, setAuthCookie, cookieOptions } from '../middleware/auth.js';
import { isImageName, isPdfName } from '../middleware/upload.js';
import { storeUploadedFile, removeStored } from '../services/storage.js';
import {
  asyncHandler, HttpError, slugify, cleanStr, cleanArr, cleanUrl, escapeRegex,
  sniffKind, unlinkQuiet,
} from '../utils/helpers.js';

const STATUSES = ['Completed', 'In Development', 'Prototype', 'Ongoing'];
const V_STATUSES = ['Verified', 'Pending', 'Unverified'];

export const login = asyncHandler(async (req, res) => {
  const email = cleanStr(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const admin = await Admin.findOne({ email }).select('+passwordHash');
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  setAuthCookie(res, signToken(admin));
  res.json({ admin: { id: admin._id, name: admin.name, email: admin.email } });
});

export const logout = (_req, res) => {
  res.clearCookie('portfolio_admin_token', cookieOptions());
  res.json({ ok: true });
};

export const me = (req, res) => res.json({ admin: { id: req.admin._id, name: req.admin.name, email: req.admin.email } });

export const stats = asyncHandler(async (_req, res) => {
  const startToday = new Date(); startToday.setUTCHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date(startToday); sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
  const [projects, certificates, publishedCerts, skills, messages, unread, visitorsTotal, visitorsToday, uniqueAgg, topPages, visitorsByDay] = await Promise.all([
    Project.countDocuments(), Certificate.countDocuments(), Certificate.countDocuments({ isPublished: true }),
    Skill.countDocuments(), ContactMessage.countDocuments(), ContactMessage.countDocuments({ isRead: false }),
    Visitor.countDocuments(), Visitor.countDocuments({ createdAt: { $gte: startToday } }),
    Visitor.aggregate([{ $match: { ipHash: { $ne: '' } } }, { $group: { _id: '$ipHash' } }, { $count: 'n' }]),
    Visitor.aggregate([
      { $group: { _id: '$path', count: { $sum: 1 } } },
      { $sort: { count: -1 } }, { $limit: 5 },
      { $project: { _id: 0, path: '$_id', count: 1 } },
    ]),
    Visitor.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', count: 1 } },
    ]),
  ]);
  res.json({
    projects, certificates, publishedCerts, skills, messages, unreadMessages: unread,
    visitors: {
      total: visitorsTotal,
      today: visitorsToday,
      unique: uniqueAgg[0]?.n || 0,
      topPages,
      last7Days: visitorsByDay,
    },
  });
});

/* ---------------- Projects ---------------- */

function parseProjectBody(body) {
  const pick = k => body?.[k];
  const data = {
    title: cleanStr(pick('title'), 160),
    category: cleanStr(pick('category'), 80) || 'Other',
    description: cleanStr(pick('description'), 4000),
    longDescription: cleanStr(pick('longDescription'), 12000),
    features: cleanArr(pick('features')),
    technologies: cleanArr(pick('technologies')),
    status: STATUSES.includes(pick('status')) ? pick('status') : 'In Development',
    githubUrl: cleanUrl(pick('githubUrl')),
    liveUrl: cleanUrl(pick('liveUrl')),
    isPublished: pick('isPublished') === true || pick('isPublished') === 'true',
    isFeatured: pick('isFeatured') === true || pick('isFeatured') === 'true',
    order: Number.isFinite(Number(pick('order'))) ? Number(pick('order')) : 0,
  };
  if (!data.title) throw new HttpError(400, 'Project title is required');
  return data;
}

async function uniqueSlug(title, excludeId) {
  const base = slugify(title);
  let slug = base; let n = 1;
  while (await Project.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) slug = `${base}-${++n}`;
  return slug;
}

export const listProjectsAdmin = asyncHandler(async (_req, res) => {
  res.json(await Project.find().sort({ order: 1, createdAt: -1 }).lean());
});

export const createProject = asyncHandler(async (req, res) => {
  const data = parseProjectBody(req.body);
  // Duplicate prevention: same title (case-insensitive) already exists.
  if (await Project.exists({ title: new RegExp('^' + escapeRegex(data.title) + '$', 'i') })) {
    if (req.file) await unlinkQuiet(req.file.path);
    throw new HttpError(409, 'A project with this title already exists.');
  }
  data.slug = await uniqueSlug(data.title);
  if (req.file) {
    const kind = await sniffKind(req.file.path);
    if (!kind || !['png', 'jpeg', 'webp'].includes(kind)) { await unlinkQuiet(req.file.path); throw new HttpError(400, 'Project image must be a valid PNG, JPG or WEBP'); }
    data.imageUrl = await storeUploadedFile(req.file, 'projects');
  }
  res.status(201).json(await Project.create(data));
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new HttpError(404, 'Project not found');
  const data = parseProjectBody(req.body);
  if (await Project.exists({ _id: { $ne: project._id }, title: new RegExp('^' + escapeRegex(data.title) + '$', 'i') })) {
    if (req.file) await unlinkQuiet(req.file.path);
    throw new HttpError(409, 'A project with this title already exists.');
  }
  data.slug = await uniqueSlug(data.title, project._id);
  if (req.file) {
    const kind = await sniffKind(req.file.path);
    if (!kind || !['png', 'jpeg', 'webp'].includes(kind)) { await unlinkQuiet(req.file.path); throw new HttpError(400, 'Project image must be a valid PNG, JPG or WEBP'); }
    await removeStored(project.imageUrl);
    data.imageUrl = await storeUploadedFile(req.file, 'projects');
  }
  Object.assign(project, data);
  res.json(await project.save());
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw new HttpError(404, 'Project not found');
  await removeStored(project.imageUrl);
  res.json({ ok: true });
});

/* ---------------- Certificates ---------------- */

function parseCertificateBody(body) {
  const data = {
    title: cleanStr(body?.title, 200),
    issuer: cleanStr(body?.issuer, 160),
    category: cleanStr(body?.category, 80) || 'Other',
    credentialId: cleanStr(body?.credentialId, 120),
    description: cleanStr(body?.description, 4000),
    verificationUrl: cleanUrl(body?.verificationUrl),
    verificationStatus: V_STATUSES.includes(body?.verificationStatus) ? body.verificationStatus : 'Pending',
    isPublished: body?.isPublished === true || body?.isPublished === 'true',
    allowDownload: body?.allowDownload === undefined ? true : (body.allowDownload === true || body.allowDownload === 'true'),
  };
  const dateRaw = cleanStr(body?.issueDate, 40);
  data.issueDate = dateRaw && !Number.isNaN(Date.parse(dateRaw)) ? new Date(dateRaw) : undefined;
  if (!data.title) throw new HttpError(400, 'Certificate title is required');
  if (!data.issuer) throw new HttpError(400, 'Issuing organization is required');
  return data;
}

async function processCertUploads(req, existing) {
  const out = {};
  // Main certificate file (field "file"): PDF or image.
  if (req.files?.file?.[0]) {
    const f = req.files.file[0];
    const kind = await sniffKind(f.path);
    const extOk = isPdfName(f.originalname) || isImageName(f.originalname);
    if (!kind || !extOk) { await unlinkQuiet(f.path); throw new HttpError(400, 'Certificate file must be a valid PDF, PNG, JPG or WEBP'); }
    if (existing) {
      await removeStored(existing.pdfUrl);
      await removeStored(existing.imageUrl);
    }
    const url = await storeUploadedFile(f, 'certificates');
    out.imageUrl = url;
    out.pdfUrl = kind === 'pdf' ? url : '';
    if (!out.pdfUrl && !req.files?.thumbnail?.[0] && !existing?.thumbnailUrl) out.thumbnailUrl = url;
  }
  // Optional thumbnail (field "thumbnail"): images only.
  if (req.files?.thumbnail?.[0]) {
    const f = req.files.thumbnail[0];
    const kind = await sniffKind(f.path);
    if (!kind || !['png', 'jpeg', 'webp'].includes(kind)) { await unlinkQuiet(f.path); throw new HttpError(400, 'Thumbnail must be a valid PNG, JPG or WEBP image'); }
    if (existing) await removeStored(existing.thumbnailUrl);
    out.thumbnailUrl = await storeUploadedFile(f, 'certificates');
  }
  return out;
}

async function assertCertUnique(data, excludeId) {
  const exact = s => new RegExp('^' + escapeRegex(s) + '$', 'i');
  const dup = { title: exact(data.title), issuer: exact(data.issuer) };
  if (excludeId) dup._id = { $ne: excludeId };
  if (await Certificate.exists(dup)) {
    throw new HttpError(409, 'A certificate with this title and issuer already exists.');
  }
  if (data.credentialId) {
    const q = { credentialId: data.credentialId };
    if (excludeId) q._id = { $ne: excludeId };
    if (await Certificate.exists(q)) {
      throw new HttpError(409, 'A certificate with this credential ID already exists.');
    }
  }
}

export const listCertificatesAdmin = asyncHandler(async (_req, res) => {
  res.json(await Certificate.find().sort({ issueDate: -1, createdAt: -1 }).lean());
});

export const createCertificate = asyncHandler(async (req, res) => {
  let uploadData = {};
  try {
    const data = parseCertificateBody(req.body);
    await assertCertUnique(data, null);
    uploadData = await processCertUploads(req, null);
    const created = await Certificate.create({ ...data, ...uploadData });
    res.status(201).json(created);
  } catch (err) {
    for (const f of [...(req.files?.file || []), ...(req.files?.thumbnail || [])]) await unlinkQuiet(f.path);
    throw err;
  }
});

export const updateCertificate = asyncHandler(async (req, res) => {
  const cert = await Certificate.findById(req.params.id);
  if (!cert) throw new HttpError(404, 'Certificate not found');
  try {
    const data = parseCertificateBody(req.body);
    await assertCertUnique(data, cert._id);
    const uploadData = await processCertUploads(req, cert);
    Object.assign(cert, data, uploadData);
    res.json(await cert.save());
  } catch (err) {
    // Only delete files uploaded in this failed request (processCertUploads validated before replacing).
    throw err;
  }
});

export const deleteCertificate = asyncHandler(async (req, res) => {
  const cert = await Certificate.findByIdAndDelete(req.params.id);
  if (!cert) throw new HttpError(404, 'Certificate not found');
  await removeStored(cert.imageUrl);
  await removeStored(cert.pdfUrl);
  await removeStored(cert.thumbnailUrl);
  res.json({ ok: true });
});

/* ---------------- Skills / Profile / Resume / Messages ---------------- */

export const listSkillsAdmin = asyncHandler(async (_req, res) => {
  res.json(await Skill.find().sort({ category: 1, order: 1, name: 1 }).lean());
});

export const createSkill = asyncHandler(async (req, res) => {
  const category = cleanStr(req.body?.category, 80);
  const name = cleanStr(req.body?.name, 80);
  if (!category || !name) throw new HttpError(400, 'Category and skill name are required');
  res.status(201).json(await Skill.create({
    category, name,
    icon: cleanStr(req.body?.icon, 60),
    note: cleanStr(req.body?.note, 160),
    order: Number(req.body?.order) || 0,
  }));
});

export const updateSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) throw new HttpError(404, 'Skill not found');
  skill.category = cleanStr(req.body?.category, 80) || skill.category;
  skill.name = cleanStr(req.body?.name, 80) || skill.name;
  skill.icon = cleanStr(req.body?.icon, 60);
  skill.note = cleanStr(req.body?.note, 160);
  skill.order = Number(req.body?.order) || 0;
  res.json(await skill.save());
});

export const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findByIdAndDelete(req.params.id);
  if (!skill) throw new HttpError(404, 'Skill not found');
  res.json({ ok: true });
});

const PROFILE_FIELDS = ['name', 'title', 'tagline', 'intro', 'about', 'goals', 'college', 'course', 'location', 'academicYear', 'graduationYear', 'marks', 'email', 'phone'];
export const updateProfile = asyncHandler(async (req, res) => {
  let profile = await Profile.findOne();
  if (!profile) profile = new Profile();
  for (const f of PROFILE_FIELDS) if (typeof req.body?.[f] === 'string') profile[f] = cleanStr(req.body[f], 4000);
  if (typeof req.body?.linkedinUrl === 'string') profile.linkedinUrl = cleanUrl(req.body.linkedinUrl);
  if (typeof req.body?.githubUrl === 'string') profile.githubUrl = cleanUrl(req.body.githubUrl);
  if (req.body?.strengths !== undefined) profile.strengths = cleanArr(req.body.strengths);
  if (req.body?.interests !== undefined) profile.interests = cleanArr(req.body.interests);
  if (req.file) {
    const kind = await sniffKind(req.file.path);
    if (!kind || !['png', 'jpeg', 'webp'].includes(kind)) { await unlinkQuiet(req.file.path); throw new HttpError(400, 'Photo must be a valid PNG, JPG or WEBP'); }
    await removeStored(profile.photoUrl);
    profile.photoUrl = await storeUploadedFile(req.file, 'projects');
  }
  res.json(await profile.save());
});

export const uploadResumeAdmin = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No resume file received');
  const kind = await sniffKind(req.file.path);
  if (kind !== 'pdf') { await unlinkQuiet(req.file.path); throw new HttpError(400, 'Resume must be a valid PDF file'); }
  const previous = await Resume.findOne().lean();
  const url = await storeUploadedFile(req.file, 'resume');
  if (previous) await removeStored(previous.url);
  await Resume.deleteMany({});
  const saved = await Resume.create({
    filename: req.file.filename,
    originalName: req.file.originalname,
    url,
    size: req.file.size,
  });
  res.json({ ok: true, resume: saved });
});

export const listMessages = asyncHandler(async (_req, res) => {
  res.json(await ContactMessage.find().sort({ createdAt: -1 }).limit(200).lean());
});

export const updateMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findById(req.params.id);
  if (!msg) throw new HttpError(404, 'Message not found');
  if (typeof req.body?.isRead === 'boolean') msg.isRead = req.body.isRead;
  res.json(await msg.save());
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) throw new HttpError(404, 'Message not found');
  res.json({ ok: true });
});

export { fs };
