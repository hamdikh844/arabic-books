import * as adminService from '../services/admin.service.js';
import { processPdf } from '../services/pdf.service.js';
import { Book } from '../models/Book.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { AppError, success } from '../utils/http.js';
import fs from 'node:fs/promises';
export async function statistics(_req, res) { return success(res, await adminService.statistics()); }
export async function users(_req, res) { return success(res, await adminService.listUsers()); }
export async function setRole(req, res) { if (req.user._id.toString() === req.params.id && req.body.role !== 'admin') throw new AppError(400, 'You cannot remove your own administrator role'); return success(res, await adminService.changeUserRole(req.params.id, req.body.role)); }
export async function knowledge(_req, res) { return success(res, await adminService.listKnowledge()); }
export async function deleteKnowledge(req, res) { await adminService.deleteKnowledge(req.params.id); return success(res, { message: 'Knowledge chunks deleted' }); }
export async function uploadKnowledge(req, res) {
  if (!req.file) throw new AppError(400, 'A PDF file is required');
  try { const result = await processPdf(req.file.path, req.body.bookId); return success(res, result, 201); }
  finally { await fs.unlink(req.file.path).catch(() => {}); }
}
export async function contact(req, res) { await ContactMessage.create(req.body); return success(res, { message: 'Message received' }, 201); }
export async function categories(_req, res) { const categories = await Book.distinct('category', { isPublished: true }); return success(res, categories.filter(Boolean)); }
