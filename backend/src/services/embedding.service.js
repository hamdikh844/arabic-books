import { getOpenAIClient } from '../config/openai.js';

export async function embedTexts(texts) {
  const client = getOpenAIClient();
  if (!client) throw new Error('OPENAI_API_KEY is required to create embeddings');
  const response = await client.embeddings.create({ model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small', input: texts });
  return response.data.map((item) => item.embedding);
}
