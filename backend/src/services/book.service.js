import { Book } from '../models/Book.js';
import { AppError } from '../utils/http.js';
import fs from 'node:fs/promises';
import { notifyReaders } from './notification.service.js';

function withPdfAvailability(book) {
  if (!book) return book;
  const hasPdf = Boolean(book.pdfFile);
  delete book.pdfFile;
  return { ...book, hasPdf };
}

export async function listBooks({ page = 1, limit = 12, search = '', category = '' }) {
  const filter = { isPublished: true };
  if (category) filter.category = category;
  if (search) filter.$text = { $search: search };
  const [data, total] = await Promise.all([
    Book.find(filter).select('+pdfFile -createdBy').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Book.countDocuments(filter),
  ]);
  return { data: data.map(withPdfAvailability), pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}
export async function getBook(id) {
  const book = await Book.findOne({ _id: id, isPublished: true }).select('+pdfFile -createdBy').lean();
  if (!book) throw new AppError(404, 'Book not found');
  return withPdfAvailability(book);
}
export async function listAdminBooks() { return (await Book.find().select('+pdfFile').sort({ createdAt: -1 }).lean()).map(withPdfAvailability); }
export async function createBook(input, userId) {
  const book = await Book.create({ ...input, createdBy: userId });
  if (book.isPublished) {
    await notifyReaders({ type: 'book_published', title: 'كتاب جديد في المكتبة', message: `أُضيف كتاب «${book.title}» إلى المكتبة.`, link: `/books/${book._id}` });
  }
  return book;
}
export async function updateBook(id, input) {
  const previous = await Book.findById(id).select('isPublished title');
  if (!previous) throw new AppError(404, 'Book not found');
  const book = await Book.findByIdAndUpdate(id, input, { new: true, runValidators: true }).select('+pdfFile');
  if (!book) throw new AppError(404, 'Book not found');
  if (!previous.isPublished && book.isPublished) {
    await notifyReaders({ type: 'book_published', title: 'كتاب جديد في المكتبة', message: `أُضيف كتاب «${book.title}» إلى المكتبة.`, link: `/books/${book._id}` });
  }
  return withPdfAvailability(book.toObject());
}
export async function getPublishedPdf(id) {
  const book = await Book.findOne({ _id: id, isPublished: true }).select('+pdfFile title').lean();
  if (!book) throw new AppError(404, 'Book not found');
  if (!book.pdfFile) throw new AppError(404, 'PDF is not available for this book');
  return { path: book.pdfFile, title: book.title };
}
export async function attachPdf(id, file) {
  const book = await Book.findById(id).select('+pdfFile');
  if (!book) throw new AppError(404, 'Book not found');
  const oldPath = book.pdfFile;
  book.pdfFile = file.path;
  book.pdfOriginalName = file.originalname.slice(0, 255);
  await book.save();
  if (oldPath && oldPath !== file.path) await fs.unlink(oldPath).catch(() => {});
  return { _id: book._id, title: book.title, pdfOriginalName: book.pdfOriginalName, hasPdf: true, isPublished: book.isPublished };
}
export async function deleteBook(id) {
  const book = await Book.findById(id).select('+pdfFile');
  if (!book) throw new AppError(404, 'Book not found');
  const pdfPath = book.pdfFile;
  await book.deleteOne();
  if (pdfPath) await fs.unlink(pdfPath).catch(() => {});
  return book;
}
