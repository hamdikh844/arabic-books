import * as bookService from '../services/book.service.js';
import { success } from '../utils/http.js';
import fs from 'node:fs/promises';
export async function list(req, res) { const result = await bookService.listBooks({ page: Number(req.query.page || 1), limit: Number(req.query.limit || 12), search: String(req.query.search || ''), category: String(req.query.category || '') }); return success(res, result.data, 200, { pagination: result.pagination }); }
export async function get(req, res) { return success(res, await bookService.getBook(req.params.id)); }
export async function create(req, res) { return success(res, await bookService.createBook(req.body, req.user._id), 201); }
export async function update(req, res) { return success(res, await bookService.updateBook(req.params.id, req.body)); }
export async function remove(req, res) { await bookService.deleteBook(req.params.id); return success(res, { message: 'Book deleted' }); }
export async function listAdmin(req, res) { return success(res, await bookService.listAdminBooks()); }
export async function downloadPdf(req, res) {
	const pdf = await bookService.getPublishedPdf(req.params.id);
	const safeName = `${pdf.title.replace(/[\\/:*?"<>|]/g, '-').slice(0, 100) || 'book'}.pdf`;
	res.type('application/pdf');
	res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(safeName)}`);
	return res.sendFile(pdf.path);
}
export async function uploadPdf(req, res) {
	if (!req.file) return res.status(400).json({ success: false, message: 'A PDF file is required' });
	try {
		return success(res, await bookService.attachPdf(req.params.id, req.file), 201);
	} catch (error) {
		await fs.unlink(req.file.path).catch(() => {});
		throw error;
	}
}
