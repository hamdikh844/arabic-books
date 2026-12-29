import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from '../utils/http.js';

export async function requireAuth(req, _res, next) {
  try {
    const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) throw new AppError(401, 'Authentication required');
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('_id name email role profileImage biography preferredLanguage createdAt');
    if (!user) throw new AppError(401, 'Invalid authentication');
    req.user = user; next();
  } catch (error) { next(error instanceof AppError ? error : new AppError(401, 'Invalid or expired token')); }
}
