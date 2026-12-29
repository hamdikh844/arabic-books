import { SupportConversation } from '../models/SupportConversation.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/http.js';

export async function listConversations() {
  return SupportConversation.find().populate('userId', 'name email role').sort({ updatedAt: -1 }).lean();
}

export async function getConversation(userId) {
  return SupportConversation.findOne({ userId }).populate('userId', 'name email role').lean();
}

export async function sendMessage({ userId, senderId, senderRole, content }) {
  let conversation = await SupportConversation.findOne({ userId });
  if (!conversation) conversation = new SupportConversation({ userId, messages: [] });
  conversation.messages.push({ senderId, senderRole, content });
  if (conversation.messages.length > 200) conversation.messages = conversation.messages.slice(-200);
  await conversation.save();
  return conversation.populate('userId', 'name email role');
}

export async function getUserConversation(userId) {
  const conversation = await getConversation(userId);
  return conversation || { userId, messages: [] };
}

export async function sendUserMessage({ userId, senderId, content }) {
  return sendMessage({ userId, senderId, senderRole: 'user', content });
}

export async function sendAdminMessage({ userId, senderId, content }) {
  return sendMessage({ userId, senderId, senderRole: 'admin', content });
}

export async function broadcastAdminMessage({ senderId, content, userIds = [] }) {
  const filter = { role: 'user' };
  if (userIds.length) filter._id = { $in: userIds };
  const recipients = await User.find(filter).select('_id').lean();
  if (!recipients.length) throw new AppError(404, 'No reader accounts were found for this message');
  const timestamp = new Date();
  await SupportConversation.bulkWrite(recipients.map(({ _id: userId }) => ({
    updateOne: {
      filter: { userId },
      update: {
        $setOnInsert: { userId },
        $push: { messages: { $each: [{ senderId, senderRole: 'admin', content, createdAt: timestamp, updatedAt: timestamp }], $slice: -200 } },
      },
      upsert: true,
    },
  })));
  return { sent: recipients.length };
}
