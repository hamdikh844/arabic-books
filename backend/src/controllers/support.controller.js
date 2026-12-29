import * as supportService from '../services/support.service.js';
import { success } from '../utils/http.js';
import { notifyUser, notifyReaders, notifyUsers } from '../services/notification.service.js';

export async function mine(req, res) {
  return success(res, await supportService.getUserConversation(req.user._id));
}

export async function sendMine(req, res) {
  return success(res, await supportService.sendUserMessage({ userId: req.user._id, senderId: req.user._id, content: req.body.content }), 201);
}

export async function list(_req, res) {
  return success(res, await supportService.listConversations());
}

export async function get(req, res) {
  return success(res, await supportService.getUserConversation(req.params.userId));
}

export async function reply(req, res) {
  const conversation = await supportService.sendAdminMessage({ userId: req.params.userId, senderId: req.user._id, content: req.body.content });
  await notifyUser(req.params.userId, { type: 'admin_message', title: 'رسالة جديدة من الإدارة', message: req.body.content.slice(0, 260), link: '/profile' });
  return success(res, conversation, 201);
}

export async function broadcast(req, res) {
  const result = await supportService.broadcastAdminMessage({ senderId: req.user._id, content: req.body.content, userIds: req.body.userIds ?? [] });
  if (req.body.userIds?.length) {
    await notifyUsers(req.body.userIds, { type: 'admin_message', title: 'رسالة جديدة من الإدارة', message: req.body.content.slice(0, 260), link: '/profile' });
  } else {
    await notifyReaders({ type: 'admin_message', title: 'رسالة جديدة من الإدارة', message: req.body.content.slice(0, 260), link: '/profile' });
  }
  return success(res, result, 201);
}
