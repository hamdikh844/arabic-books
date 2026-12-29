import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/http.js';

export async function notifyReaders(notification) {
  try {
    const readers = await User.find({ role: 'user' }).select('_id').lean();
    if (!readers.length) return;
    await Notification.insertMany(readers.map(({ _id: userId }) => ({ ...notification, userId })), { ordered: false });
  } catch (error) {
    console.error('Could not create reader notifications:', error.message);
  }
}

export async function notifyUsers(userIds, notification) {
  try {
    const readers = await User.find({ _id: { $in: userIds }, role: 'user' }).select('_id').lean();
    if (!readers.length) return;
    await Notification.insertMany(readers.map(({ _id: userId }) => ({ ...notification, userId })), { ordered: false });
  } catch (error) {
    console.error('Could not create targeted reader notifications:', error.message);
  }
}

export async function notifyUser(userId, notification) {
  try {
    await Notification.create({ ...notification, userId });
  } catch (error) {
    console.error('Could not create user notification:', error.message);
  }
}

export async function listForUser(userId) {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ userId }).sort({ createdAt: -1 }).limit(30).lean(),
    Notification.countDocuments({ userId, readAt: null }),
  ]);
  return { notifications, unreadCount };
}

export async function markRead(userId, notificationId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { $set: { readAt: new Date() } },
    { new: true },
  ).lean();
  if (!notification) throw new AppError(404, 'Notification not found');
  return notification;
}

export async function markAllRead(userId) {
  const result = await Notification.updateMany({ userId, readAt: null }, { $set: { readAt: new Date() } });
  return { updated: result.modifiedCount };
}
