import AsyncStorage from '@react-native-async-storage/async-storage';
import { NewsArticle } from '../types/types';

const CACHE_KEY = 'cached_articles';
const CACHE_TIMESTAMP_KEY = 'cached_articles_time';
const CACHE_TTL = 30 * 60 * 1000;

interface CachePayload {
  articles: NewsArticle[];
  timestamp: number;
}

export async function saveArticlesToCache(articles: NewsArticle[]): Promise<void> {
  try {
    const payload: CachePayload = { articles, timestamp: Date.now() };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    await AsyncStorage.setItem(CACHE_TIMESTAMP_KEY, String(Date.now()));
  } catch {}
}

export async function loadArticlesFromCache(): Promise<NewsArticle[] | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const payload: CachePayload = JSON.parse(raw);
    if (!payload.articles || !Array.isArray(payload.articles)) return null;

    const age = Date.now() - (payload.timestamp || 0);
    if (age > CACHE_TTL * 3) return null;

    return payload.articles;
  } catch {
    return null;
  }
}

export async function isOnline(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://httpbin.org/get', {
      method: 'HEAD',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}
