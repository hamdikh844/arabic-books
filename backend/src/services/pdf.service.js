import fs from 'node:fs/promises';
import pdf from 'pdf-parse/lib/pdf-parse.js';
import { Book } from '../models/Book.js';
import { KnowledgeChunk } from '../models/KnowledgeChunk.js';
import { embedTexts } from './embedding.service.js';
import { AppError } from '../utils/http.js';

function splitPages(pages, maxCharacters = 1000) {
  const chunks = [];
  for (const page of pages) {
    const paragraphs = page.text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
    let current = '';
    for (const paragraph of paragraphs) {
      if (current && current.length + paragraph.length > maxCharacters) { chunks.push({ content: current, pageNumber: page.pageNumber }); current = ''; }
      for (let offset = 0; offset < paragraph.length; offset += maxCharacters) {
        const part = paragraph.slice(offset, offset + maxCharacters);
        if (part.length === maxCharacters) chunks.push({ content: part, pageNumber: page.pageNumber });
        else current = current ? `${current}\n${part}` : part;
      }
    }
    if (current) chunks.push({ content: current, pageNumber: page.pageNumber });
  }
  return chunks;
}
export async function processPdf(filePath, bookId) {
  const book = await Book.findById(bookId);
  if (!book) throw new AppError(404, 'Book not found');
  const pages = [];
  const buffer = await fs.readFile(filePath);
  await pdf(buffer, { pagerender: async (pageData) => {
    const content = await pageData.getTextContent({ normalizeWhitespace: true, disableCombineTextItems: false });
    const text = content.items.map((item) => item.str).join(' ').replace(/\s+/g, ' ').trim();
    pages.push({ pageNumber: pageData.pageIndex + 1, text });
    return text;
  } });
  const chunks = splitPages(pages);
  if (!chunks.length) throw new AppError(400, 'No extractable text found. Scanned PDFs require OCR, which is not configured.');
  const embeddings = process.env.OPENAI_API_KEY ? await embedTexts(chunks.map((item) => item.content)) : [];
  await KnowledgeChunk.deleteMany({ bookId });
  await KnowledgeChunk.insertMany(chunks.map((item, index) => ({ bookId, content: item.content, pageNumber: item.pageNumber, chunkIndex: index, ...(embeddings[index] ? { embedding: embeddings[index] } : {}), metadata: { embeddingStatus: embeddings[index] ? 'ready' : 'pending' } })));
  return { chunks: chunks.length, embeddingsReady: embeddings.length > 0, pages: pages.length };
}
