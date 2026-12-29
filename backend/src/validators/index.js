import { body, param, query, validationResult } from 'express-validator';
import { AppError } from '../utils/http.js';

export function validate(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return next(Object.assign(new AppError(400, 'Request validation failed'), { details: errors.array().map(({ path, msg }) => ({ field: path, message: msg })) }));
  next();
}
export const registerRules = [body('name').trim().isLength({ min: 2, max: 80 }), body('email').trim().isEmail().normalizeEmail(), body('password').isLength({ min: 8, max: 128 })];
export const loginRules = [body('email').trim().isEmail().normalizeEmail(), body('password').isString().isLength({ min: 1, max: 128 })];
export const bookCreateRules = [body('title').trim().isLength({ min: 1, max: 200 }), body('description').trim().isLength({ min: 1, max: 12000 }), body('category').optional().isString().isLength({ max: 100 }), body('isPublished').optional().isBoolean()];
export const idRules = [param('id').isMongoId()];
export const chatRules = [body('message').trim().isLength({ min: 1, max: 4000 }), body('sessionId').trim().isLength({ min: 8, max: 128 })];
export const paginationRules = [query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 100 })];
export const contactRules = [body('name').trim().isLength({ min: 2, max: 100 }), body('email').trim().isEmail().normalizeEmail(), body('message').trim().isLength({ min: 1, max: 3000 })];
