import { Router } from 'express';
import { body } from 'express-validator';
import * as controller from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { profileImageUpload } from '../middleware/upload.middleware.js';
import { loginRules, registerRules, validate } from '../validators/index.js';
const router = Router();
router.post('/register', registerRules, validate, controller.register);
router.post('/login', loginRules, validate, controller.login);
router.get('/profile', requireAuth, controller.profile);
router.put('/profile', requireAuth, [
	body('name').optional().trim().isLength({ min: 2, max: 80 }),
	body('biography').optional().isString().isLength({ max: 500 }),
	body('preferredLanguage').optional().isIn(['ar', 'en', 'fr']),
], validate, controller.updateProfile);
router.post('/profile/image', requireAuth, profileImageUpload.single('image'), controller.uploadProfileImage);
export default router;
