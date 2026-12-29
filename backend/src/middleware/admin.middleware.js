import { AppError } from '../utils/http.js';
export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') return next(new AppError(403, 'Administrator access required'));
  next();
}
