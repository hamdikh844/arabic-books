import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  profileImage: { type: String, default: '' },
  biography: { type: String, trim: true, maxlength: 500, default: '' },
  preferredLanguage: { type: String, enum: ['ar', 'en', 'fr'], default: 'ar' },
}, { timestamps: { createdAt: true, updatedAt: true } });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.comparePassword = function comparePassword(value) { return bcrypt.compare(value, this.password); };
userSchema.set('toJSON', { transform(_doc, ret) { delete ret.password; delete ret.__v; return ret; } });
export const User = mongoose.model('User', userSchema);
