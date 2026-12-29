import { User } from '../models/User.js';
import { Book } from '../models/Book.js';
import { Conversation } from '../models/Conversation.js';
import { KnowledgeChunk } from '../models/KnowledgeChunk.js';
import { AppError } from '../utils/http.js';
export async function statistics() { const [users, books, conversations, knowledgeChunks] = await Promise.all([User.countDocuments(), Book.countDocuments(), Conversation.countDocuments(), KnowledgeChunk.countDocuments()]); return { users, books, conversations, knowledgeChunks }; }
export async function listUsers() { return User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(500).lean(); }
export async function changeUserRole(id, role) { const user = await User.findByIdAndUpdate(id, { role }, { new: true, runValidators: true }).select('name email role'); if (!user) throw new AppError(404, 'User not found'); return user; }
export async function listKnowledge() { return KnowledgeChunk.find().populate('bookId', 'title').select('content pageNumber chunkIndex bookId createdAt').sort({ createdAt: -1 }).limit(500).lean(); }
export async function deleteKnowledge(id) { const result = await KnowledgeChunk.findByIdAndDelete(id); if (!result) throw new AppError(404, 'Knowledge source not found'); return result; }
