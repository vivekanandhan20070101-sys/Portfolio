import mongoose from 'mongoose';

const SkillSchema = new mongoose.Schema({
  category: { type: String, required: true, trim: true, maxlength: 80 },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  icon: { type: String, default: '', trim: true, maxlength: 60 },
  note: { type: String, default: '', trim: true, maxlength: 160 },
  order: { type: Number, default: 0 },
}, { timestamps: true });

export const Skill = mongoose.models.Skill || mongoose.model('Skill', SkillSchema);
export default Skill;
