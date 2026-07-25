export type NewsCategory = 'general' | 'tech' | 'science' | 'sports' | 'culture' | 'business';

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  pubDate: string;
  source: string;
  sourceIcon: string;
  category: NewsCategory;
  imageUrl?: string;
}

export interface NewsSource {
  id: string;
  name: string;
  icon: string;
  rssUrl: string;
  category: NewsCategory;
  enabled: boolean;
}

export const CATEGORY_LABELS: Record<NewsCategory, string> = {
  general: 'Главное',
  tech: 'Технологии',
  science: 'Наука',
  sports: 'Спорт',
  culture: 'Культура',
  business: 'Экономика',
};

export const CATEGORY_ICONS: Record<NewsCategory, string> = {
  general: '📰',
  tech: '💻',
  science: '🔬',
  sports: '⚽',
  culture: '🎭',
  business: '📈',
};
