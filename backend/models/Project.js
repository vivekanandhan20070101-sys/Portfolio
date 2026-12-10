import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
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
}, { timestamps: true });

export const Project = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
export default Project;
