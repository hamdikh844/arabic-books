import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from '../utils/http.js';

function tokenFor(user) { return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }); }
function publicUser(user) { return { id: user._id.toString(), name: user.name, email: user.email, role: user.role, profileImage: user.profileImage || '', biography: user.biography || '', preferredLanguage: user.preferredLanguage || 'ar', createdAt: user.createdAt }; }
export async function register(input) {
  if (await User.exists({ email: input.email })) throw new AppError(409, 'An account with this email already exists');
  const user = await User.create({ name: input.name, email: input.email, password: input.password });
  return { token: tokenFor(user), user: publicUser(user) };
}
export async function login(input) {
  const user = await User.findOne({ email: input.email }).select('+password');
  if (!user || !(await user.comparePassword(input.password))) throw new AppError(401, 'Email or password is incorrect');
  return { token: tokenFor(user), user: publicUser(user) };
}
export function profile(user) { return publicUser(user); }
