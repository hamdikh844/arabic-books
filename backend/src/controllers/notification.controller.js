import * as notificationService from '../services/notification.service.js';
import { success } from '../utils/http.js';

export async function listMine(req, res) {
  return success(res, await notificationService.listForUser(req.user._id));
}

export async function markRead(req, res) {
  return success(res, await notificationService.markRead(req.user._id, req.params.id));
}

export async function markAllRead(req, res) {
  return success(res, await notificationService.markAllRead(req.user._id));
}
