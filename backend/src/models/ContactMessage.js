import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
  status: { type: String, enum: ['new', 'reviewed'], default: 'new' },
}, { timestamps: true });
schema.index({ createdAt: -1 });
export const ContactMessage = mongoose.model('ContactMessage', schema);
