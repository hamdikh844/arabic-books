import * as chatService from '../services/chat.service.js';
import { success } from '../utils/http.js';
export async function send(req, res) { return success(res, await chatService.sendMessage({ ...req.body, userId: req.user?._id })); }
export async function history(req, res) { return success(res, await chatService.getHistory(String(req.query.sessionId || ''), req.user?._id)); }
export async function clear(req, res) { await chatService.clearHistory(req.params.id, req.user?._id); return success(res, { message: 'Conversation history cleared' }); }
