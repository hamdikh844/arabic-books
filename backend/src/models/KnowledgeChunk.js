import mongoose from 'mongoose';

const knowledgeChunkSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true, index: true },
  content: { type: String, required: true, maxlength: 12000 },
  embedding: { type: [Number], default: undefined },
  pageNumber: { type: Number, min: 1, default: null },
  chunkIndex: { type: Number, required: true, min: 0 },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });
knowledgeChunkSchema.index({ bookId: 1, chunkIndex: 1 }, { unique: true });
export const KnowledgeChunk = mongoose.model('KnowledgeChunk', knowledgeChunkSchema);
