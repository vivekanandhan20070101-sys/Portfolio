import mongoose from 'mongoose';

export const CERTIFICATE_CATEGORIES = [
  'Programming', 'Java', 'Python', 'Web Development', 'Artificial Intelligence',
  'Machine Learning', 'Cloud Computing', 'AWS', 'Cybersecurity', 'IoT',
  'Embedded Systems', 'Database', 'Internship', 'Workshop', 'Symposium', 'Other',
];

const CertificateSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  issuer: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, default: 'Other', trim: true, maxlength: 80 },
  issueDate: { type: Date },
  credentialId: { type: String, default: '', trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 4000 },
  // File references only (Cloudinary secure_url or local /uploads path) —
  // binary files are never stored inside MongoDB documents.
  imageUrl: { type: String, default: '' },
  pdfUrl: { type: String, default: '' },
  thumbnailUrl: { type: String, default: '' },
  verificationUrl: { type: String, default: '' },
  verificationStatus: { type: String, enum: ['Verified', 'Pending', 'Unverified'], default: 'Pending' },
  allowDownload: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: false },
}, { timestamps: true });

export const Certificate = mongoose.models.Certificate || mongoose.model('Certificate', CertificateSchema);
export default Certificate;
