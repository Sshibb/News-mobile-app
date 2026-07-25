import { XMLParser } from 'fast-xml-parser';
import { NewsArticle, NewsSource } from '../types/types';

const parser = new XMLParser({
  ignoreAttributes: false,
  isArray: () => false,
});

function extractCDATA(text: unknown): string {
  if (typeof text === 'string') {
    return text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
  }
  return '';
}

function extractDescription(raw: string): string {
  const cleaned = extractCDATA(raw);
  const withoutTags = cleaned.replace(/<[^>]*>/g, '').trim();
  return withoutTags.length > 200 ? withoutTags.slice(0, 200) + '...' : withoutTags;
}

function extractImage(item: any): string | undefined {
  if (item['media:content']?.$?.url) return item['media:content'].$.url;
  if (item['media:thumbnail']?.$?.url) return item['media:thumbnail'].$.url;
  if (item.enclosure?.$?.url && item.enclosure.$.type?.startsWith('image')) {
    return item.enclosure.$.url;
  }
  const desc = extractCDATA(item.description || '');
  const match = desc.match(/<img[^>]+src="([^"]+)"/);
  return match?.[1];
}

export async function fetchRSS(source: NewsSource): Promise<NewsArticle[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(source.rssUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'NewsApp/1.0' },
    });
    clearTimeout(timeout);

    if (!response.ok) return [];

    const text = await response.text();
    const xml = parser.parse(text);

    const channel = xml.rss?.channel || xml.feed;
    if (!channel) return [];

    let items = channel.item || channel.entry || [];
    if (!Array.isArray(items)) items = [items];

    return items.slice(0, 20).map((item: any, index: number) => {
      const title = extractCDATA(item.title || '');
      const description = extractDescription(item.description || item.summary || '');
      const link = item.link?.href || item.link || item.guid || '';
      const pubDate = item.pubDate || item.updated || item.published || '';

      return {
        id: `${source.id}_${index}_${Date.now()}`,
        title,
        description,
        link: typeof link === 'string' ? link : link?.toString?.() || '',
        pubDate: pubDate.toString(),
        source: source.name,
        sourceIcon: source.icon,
        category: source.category,
        imageUrl: extractImage(item),
      };
    }).filter((a: NewsArticle) => a.title);
  } catch {
    return [];
  }
}

export async function fetchAllSources(sources: NewsSource[]): Promise<NewsArticle[]> {
  const enabled = sources.filter((s) => s.enabled);
  const results = await Promise.allSettled(enabled.map(fetchRSS));

  const articles = results
    .filter((r): r is PromiseFulfilledResult<NewsArticle[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value);

  return articles.sort((a, b) => {
    const dateA = new Date(a.pubDate).getTime() || 0;
    const dateB = new Date(b.pubDate).getTime() || 0;
    return dateB - dateA;
  });
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';

  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин назад`;
  if (hours < 24) return `${hours} ч назад`;
  if (days < 7) return `${days} дн назад`;

  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}
