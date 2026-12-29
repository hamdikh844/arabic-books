import mongoose from 'mongoose';

const supportMessageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['user', 'admin'], required: true },
  content: { type: String, required: true, trim: true, maxlength: 4000 },
}, { timestamps: true });

const supportConversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  messages: { type: [supportMessageSchema], default: [] },
}, { timestamps: true });

export const SupportConversation = mongoose.model('SupportConversation', supportConversationSchema);
