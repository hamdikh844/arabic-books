import { User } from '../models/User.js';
import { success } from '../utils/http.js';
export async function me(req, res) { const user = await User.findById(req.user._id).select('name email role profileImage createdAt').lean(); return success(res, user); }
