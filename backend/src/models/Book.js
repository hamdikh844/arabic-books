import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, required: true, trim: true, maxlength: 12000 },
  coverImage: { type: String, default: '' },
  category: { type: String, trim: true, maxlength: 100, default: '' },
  publicationDate: { type: Date, default: null },
  pdfFile: { type: String, default: '', select: false },
  pdfOriginalName: { type: String, trim: true, maxlength: 255, default: '' },
  isPublished: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
bookSchema.index({ isPublished: 1, createdAt: -1 });
bookSchema.index({ title: 'text', description: 'text', category: 'text' });
export const Book = mongoose.model('Book', bookSchema);
