import * as authService from '../services/auth.service.js';
import { User } from '../models/User.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { profileUploadDirectory } from '../middleware/upload.middleware.js';
import { success } from '../utils/http.js';
export async function register(req, res) { return success(res, await authService.register(req.body), 201); }
export async function login(req, res) { return success(res, await authService.login(req.body)); }
export function profile(req, res) { return success(res, authService.profile(req.user)); }
export async function updateProfile(req, res) {
	const updates = {};
	for (const field of ['name', 'biography', 'preferredLanguage']) {
		if (req.body[field] !== undefined) updates[field] = req.body[field];
	}
	const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('name email role profileImage biography preferredLanguage createdAt');
	return success(res, authService.profile(user));
}

function hasValidImageSignature(buffer, mimeType) {
	if (mimeType === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
	if (mimeType === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
	if (mimeType === 'image/webp') return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
	return false;
}

export async function uploadProfileImage(req, res) {
	if (!req.file) return res.status(400).json({ success: false, message: 'A profile image is required' });
	try {
		const imageStart = await fs.readFile(req.file.path);
		if (!hasValidImageSignature(imageStart, req.file.mimetype)) {
			throw Object.assign(new Error('The uploaded file is not a valid image'), { status: 400, expose: true });
		}
		const previousImage = req.user.profileImage;
		const user = await User.findByIdAndUpdate(req.user._id, { profileImage: `/uploads/profiles/${req.file.filename}` }, { new: true, runValidators: true });
		if (previousImage?.startsWith('/uploads/profiles/')) {
			await fs.unlink(path.join(profileUploadDirectory, path.basename(previousImage))).catch(() => {});
		}
		return success(res, authService.profile(user));
	} catch (error) {
		await fs.unlink(req.file.path).catch(() => {});
		throw error;
	}
}
