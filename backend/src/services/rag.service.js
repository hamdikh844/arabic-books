import { KnowledgeChunk } from '../models/KnowledgeChunk.js';
import { embedTexts } from './embedding.service.js';

function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || a.length !== b.length || !a.length) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; normA += a[i] ** 2; normB += b[i] ** 2; }
  return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
}
export async function retrievePassages(question, limit = 5) {
  if (process.env.VECTOR_SEARCH_MODE === 'atlas') {
    const vector = (await embedTexts([question]))[0];
    return KnowledgeChunk.aggregate([{ $vectorSearch: { index: process.env.ATLAS_VECTOR_INDEX || 'knowledge_embedding_index', path: 'embedding', queryVector: vector, numCandidates: 100, limit, filter: {} } }, { $lookup: { from: 'books', localField: 'bookId', foreignField: '_id', as: 'book' } }, { $unwind: '$book' }, { $match: { 'book.isPublished': true } }, { $project: { content: 1, pageNumber: 1, bookTitle: '$book.title', score: { $meta: 'vectorSearchScore' } } }]);
  }
  if (!process.env.OPENAI_API_KEY) return [];
  const vector = (await embedTexts([question]))[0];
  const candidates = await KnowledgeChunk.find({ embedding: { $exists: true, $ne: [] } }).populate({ path: 'bookId', match: { isPublished: true }, select: 'title isPublished' }).lean();
  return candidates.filter((item) => item.bookId).map((item) => ({ ...item, score: cosineSimilarity(item.embedding, vector), bookTitle: item.bookId.title })).sort((a, b) => b.score - a.score).slice(0, limit).filter((item) => item.score > 0.15);
}
