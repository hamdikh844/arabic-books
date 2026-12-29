import { Conversation } from '../models/Conversation.js';
import { answerQuestion } from './ai.service.js';

export async function sendMessage({ message, sessionId, userId }) {
  let conversation = await Conversation.findOne({ sessionId, userId: userId || null });
  const history = conversation?.messages.map(({ role, content }) => ({ role, content })) || [];
  const response = await answerQuestion(message, history);
  if (!conversation) conversation = new Conversation({ sessionId, userId: userId || null, messages: [] });
  conversation.messages.push({ role: 'user', content: message });
  conversation.messages.push({ role: 'assistant', content: response.answer, sources: response.sources });
  if (conversation.messages.length > 60) conversation.messages = conversation.messages.slice(-60);
  await conversation.save();
  return response;
}
export async function getHistory(sessionId, userId) { return Conversation.find({ sessionId, userId: userId || null }).sort({ updatedAt: -1 }).select('sessionId messages createdAt updatedAt').lean(); }
export async function clearHistory(sessionId, userId) { return Conversation.deleteMany({ sessionId, userId: userId || null }); }
