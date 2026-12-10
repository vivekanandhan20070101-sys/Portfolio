import mongoose from 'mongoose';

const ResumeSchema = new mongoose.Schema({
  filename: { type: String, default: '' },
  originalName: { type: String, default: '' },
  url: { type: String, default: '' },
  size: { type: Number, default: 0 },
}, { timestamps: true });

export const Resume = mongoose.models.Resume || mongoose.model('Resume', ResumeSchema);
export default Resume;
