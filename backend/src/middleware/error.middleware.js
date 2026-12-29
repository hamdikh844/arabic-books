import multer from 'multer';
import { AppError } from '../utils/http.js';

export function notFound(req, _res, next) { next(new AppError(404, `Route not found: ${req.method} ${req.path}`)); }
export function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ success: false, message: error.code === 'LIMIT_FILE_SIZE' ? 'Uploaded file is too large' : 'Invalid file upload' });
  }
  if (error?.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(error.errors).map((item) => item.message) });
  if (error?.code === 11000) return res.status(409).json({ success: false, message: 'A record with this value already exists' });
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, message: error.expose ? error.message : 'Internal server error', ...(error.details ? { errors: error.details } : {}) });
}
