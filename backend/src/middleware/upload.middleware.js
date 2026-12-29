import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import multer from 'multer';
import { AppError } from '../utils/http.js';

const uploadDirectory = path.resolve(process.env.UPLOAD_DIR || 'uploads');
export const profileUploadDirectory = path.join(uploadDirectory, 'profiles');
fs.mkdirSync(uploadDirectory, { recursive: true });
fs.mkdirSync(profileUploadDirectory, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, done) => done(null, uploadDirectory),
  filename: (_req, file, done) => done(null, `${Date.now()}-${crypto.randomUUID()}.pdf`),
});
export const pdfUpload = multer({
  storage,
  limits: { fileSize: Number(process.env.MAX_PDF_SIZE_MB || 20) * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    const validExtension = path.extname(file.originalname).toLowerCase() === '.pdf';
    if (file.mimetype !== 'application/pdf' || !validExtension) return done(new AppError(400, 'Only PDF files are accepted'));
    done(null, true);
  },
});

const imageExtensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const profileStorage = multer.diskStorage({
  destination: (_req, _file, done) => done(null, profileUploadDirectory),
  filename: (_req, file, done) => done(null, `${randomUUID()}${imageExtensions[file.mimetype] || '.img'}`),
});
export const profileImageUpload = multer({
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const expectedExtension = imageExtensions[file.mimetype];
    if (!expectedExtension || extension !== expectedExtension) return done(new AppError(400, 'Choose a JPG, PNG, or WebP image'));
    done(null, true);
  },
});
