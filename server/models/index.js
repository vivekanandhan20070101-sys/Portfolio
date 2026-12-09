import mongoose from 'mongoose';
const { Schema } = mongoose;

export const Admin = mongoose.models.Admin || mongoose.model('Admin', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true }));

export const Project = mongoose.models.Project || mongoose.model('Project', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  category: { type: String, default: 'Other', trim: true, maxlength: 80 },
  description: { type: String, default: '', maxlength: 4000 },
  longDescription: { type: String, default: '', maxlength: 12000 },
  features: { type: [String], default: [] },
  technologies: { type: [String], default: [] },
  status: { type: String, enum: ['Completed', 'In Development', 'Prototype', 'Ongoing'], default: 'In Development' },
  imageUrl: { type: String, default: '' },
  githubUrl: { type: String, default: '' },
  liveUrl: { type: String, default: '' },
  isPublished: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { timestamps: true }));

export const CERTIFICATE_CATEGORIES = [
  'Programming', 'Java', 'Python', 'Web Development', 'Artificial Intelligence',
  'Machine Learning', 'Cloud Computing', 'AWS', 'Cybersecurity', 'IoT',
  'Embedded Systems', 'Database', 'Internship', 'Workshop', 'Symposium', 'Other',
];

export const Certificate = mongoose.models.Certificate || mongoose.model('Certificate', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  issuer: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, default: 'Other', trim: true, maxlength: 80 },
  issueDate: { type: Date },
  credentialId: { type: String, default: '', trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 4000 },
  imageUrl: { type: String, default: '' },   // stored file reference (PDF or image)
  pdfUrl: { type: String, default: '' },     // stored file reference when a PDF is uploaded
  thumbnailUrl: { type: String, default: '' },
  verificationUrl: { type: String, default: '' },
  verificationStatus: { type: String, enum: ['Verified', 'Pending', 'Unverified'], default: 'Pending' },
  allowDownload: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: false },
}, { timestamps: true }));

export const Skill = mongoose.models.Skill || mongoose.model('Skill', new Schema({
  category: { type: String, required: true, trim: true, maxlength: 80 },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  icon: { type: String, default: '', trim: true, maxlength: 60 }, // lucide icon key used by client
  note: { type: String, default: '', trim: true, maxlength: 160 },
  order: { type: Number, default: 0 },
}, { timestamps: true }));

export const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  subject: { type: String, default: '', trim: true, maxlength: 200 },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  isRead: { type: Boolean, default: false },
}, { timestamps: true }));

export const Profile = mongoose.models.Profile || mongoose.model('Profile', new Schema({
  name: { type: String, default: 'Vivekanandhan S.' },
  title: { type: String, default: 'Aspiring Software Developer' },
  tagline: { type: String, default: 'Information Technology Student | Technology Enthusiast | Software Developer Fresher' },
  intro: { type: String, default: "Hello, I'm Vivekanandhan S., an aspiring software developer and Information Technology student passionate about building innovative software, exploring artificial intelligence, and developing real-world technology solutions." },
  about: { type: String, default: '' },
  goals: { type: String, default: '' },
  strengths: { type: [String], default: [] },
  interests: { type: [String], default: [] },
  college: { type: String, default: 'Nandha College of Technology' },
  course: { type: String, default: 'Information Technology' },
  location: { type: String, default: 'Erode, Tamil Nadu, India' },
  academicYear: { type: String, default: '' },   // editable placeholder -- not invented
  graduationYear: { type: String, default: '' }, // editable placeholder -- not invented
  marks: { type: String, default: '' },          // editable placeholder -- not invented
  email: { type: String, default: 'vivekanandhan20070101@gmail.com' },
  phone: { type: String, default: '+91 6383857933' },
  linkedinUrl: { type: String, default: 'https://www.linkedin.com/in/vivekanandhan-s-0bb7b3379/' },
  githubUrl: { type: String, default: 'https://github.com/vivekanandhan20070101-sys' },
  photoUrl: { type: String, default: '' },
}, { timestamps: true }));

export const Resume = mongoose.models.Resume || mongoose.model('Resume', new Schema({
  filename: { type: String, default: '' },
  originalName: { type: String, default: '' },
  url: { type: String, default: '' },
  size: { type: Number, default: 0 },
}, { timestamps: true }));
