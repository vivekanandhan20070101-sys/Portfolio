import mongoose from 'mongoose';

/** First-party pageview analytics. Raw IPs are never stored — only a
 *  salted SHA-256 hash (ipHash) for approximate unique-visitor counts. */
const VisitorSchema = new mongoose.Schema({
  path: { type: String, required: true, trim: true, maxlength: 200 },
  referrer: { type: String, default: '', trim: true, maxlength: 500 },
  userAgent: { type: String, default: '', trim: true, maxlength: 300 },
  ipHash: { type: String, default: '', trim: true, maxlength: 64 },
}, { timestamps: true });

VisitorSchema.index({ createdAt: -1 });
VisitorSchema.index({ path: 1 });

export const Visitor = mongoose.models.Visitor || mongoose.model('Visitor', VisitorSchema);
export default Visitor;
