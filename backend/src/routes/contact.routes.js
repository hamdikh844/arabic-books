import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { contact } from '../controllers/admin.controller.js';
import { contactRules, validate } from '../validators/index.js';
const router = Router();
router.post('/', rateLimit({ windowMs: 15 * 60_000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false }), contactRules, validate, contact);
export default router;
