import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = 'AIzaSyAyL-Vu6TQZ2pNZmRyUWMe9DgCQtW5qxEI';

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export async function summarizeArticle(title: string, description: string, source: string): Promise<string> {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'AIzaSyAyL-Vu6TQZ2pNZmRyUWMe9DgCQtW5qxEI') {
    return 'Добавьте GEMINI_API_KEY в src/api/gemini.ts';
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `Ты — краткий новостной редактор. Суммаризируй эту статью в 2-3 предложениях на русском языке. Будь точным и информативным.

Заголовок: ${title}
Источник: ${source}
Описание: ${description}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return text || 'Не удалось создать суммаризацию';
  } catch {
    return 'Ошибка при обращении к AI';
  }
}
