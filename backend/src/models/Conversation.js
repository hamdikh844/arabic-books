import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true, maxlength: 12000 },
  sources: [{ bookTitle: String, pageNumber: Number, excerpt: String }],
}, { timestamps: true, _id: true });
const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  sessionId: { type: String, required: true, maxlength: 128, index: true },
  messages: { type: [messageSchema], default: [] },
}, { timestamps: true });
conversationSchema.index({ sessionId: 1, updatedAt: -1 });
export const Conversation = mongoose.model('Conversation', conversationSchema);
