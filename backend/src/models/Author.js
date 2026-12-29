import mongoose from 'mongoose';

const authorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  biography: { type: String, default: '', maxlength: 20000 },
  profileImage: { type: String, default: '' },
  achievements: { type: [String], default: [] },
  socialLinks: { type: [{ label: { type: String, required: true }, url: { type: String, required: true } }], default: [] },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
export const Author = mongoose.model('Author', authorSchema);
