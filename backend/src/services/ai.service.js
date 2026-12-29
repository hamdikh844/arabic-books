import { getOpenAIClient } from '../config/openai.js';
import { retrievePassages } from './rag.service.js';
import { AppError } from '../utils/http.js';

export async function answerQuestion(question, history = []) {
  const client = getOpenAIClient();
  if (!client) return { answer: 'المساعد الذكي غير مُفعّل حالياً. لا تتوفر إجابة موثقة حتى تُضاف مصادر المعرفة وتُضبط خدمة الذكاء الاصطناعي.', sources: [] };
  const passages = await retrievePassages(question);
  if (!passages.length) return { answer: 'لم أجد في المصادر المتاحة معلومات موثقة تجيب عن هذا السؤال. يمكنك المحاولة بعد إضافة كتب أو مصادر معتمدة إلى المكتبة.', sources: [] };
  const context = passages.map((item, index) => `[${index + 1}] الكتاب: ${item.bookTitle} | الصفحة: ${item.pageNumber ?? 'غير محددة'}\n${item.content}`).join('\n\n');
  try {
    const completion = await client.chat.completions.create({ model: process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini', temperature: 0.2, messages: [
      { role: 'system', content: 'أنت مساعد أدبي عربي. أجب باللغة العربية اعتماداً حصراً على المقاطع الموثقة في السياق. لا تخترع معلومات. إذا لم يكف السياق فأخبر المستخدم بوضوح. أشر إلى المصادر بأرقامها بين أقواس مربعة مثل [1].' },
      ...history.slice(-8).map((message) => ({ role: message.role, content: message.content })),
      { role: 'user', content: `السياق الموثق:\n${context}\n\nسؤال المستخدم: ${question}` },
    ] });
    const answer = completion.choices[0]?.message?.content?.trim() || 'لم أتمكن من صياغة إجابة من المصادر المتاحة.';
    return { answer, sources: passages.map((item) => ({ bookTitle: item.bookTitle, pageNumber: item.pageNumber ?? undefined, excerpt: item.content.slice(0, 350) })) };
  } catch (error) { console.error('AI provider request failed:', error); throw new AppError(502, 'تعذر الاتصال بخدمة المساعد الآن'); }
}
