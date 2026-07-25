import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { fetchAllSources, formatDate } from '../api/news';
import { defaultSources } from '../data/sources';
import { NewsArticle, NewsCategory, CATEGORY_LABELS, CATEGORY_ICONS } from '../types/types';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  navigation: any;
}

const categories: (NewsCategory | 'all')[] = ['all', 'general', 'tech', 'science', 'sports', 'culture', 'business'];

export default function HomeScreen({ navigation }: Props) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'all'>('all');

  const loadNews = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    const data = await fetchAllSources(defaultSources);
    setArticles(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      if (articles.length === 0) loadNews();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNews(false);
    setRefreshing(false);
  };

  const filtered = selectedCategory === 'all'
    ? articles
    : articles.filter((a) => a.category === selectedCategory);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Загрузка новостей...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Новости</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Sources')}>
          <Ionicons name="settings-outline" size={26} color="#888" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF6B35" />
        }
        ListHeaderComponent={
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            renderItem={({ item }) => {
              const isActive = selectedCategory === item;
              return (
                <TouchableOpacity
                  style={[styles.chip, isActive && styles.chipActive]}
                  onPress={() => setSelectedCategory(item)}
                >
                  <Text style={styles.chipEmoji}>
                    {item === 'all' ? '🔥' : CATEGORY_ICONS[item as NewsCategory]}
                  </Text>
                  <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                    {item === 'all' ? 'Все' : CATEGORY_LABELS[item as NewsCategory]}
                  </Text>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.chipContent}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cloud-offline" size={48} color="#333" />
            <Text style={styles.emptyText}>Нет новостей</Text>
            <Text style={styles.emptySubtext}>Потяни вниз чтобы обновить</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.articleCard}
            onPress={() => navigation.navigate('ArticleDetail', { article: item })}
            activeOpacity={0.7}
          >
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.articleImage} />
            ) : (
              <View style={styles.articleImagePlaceholder}>
                <Text style={styles.articlePlaceholderEmoji}>{item.sourceIcon}</Text>
              </View>
            )}
            <View style={styles.articleContent}>
              <View style={styles.articleSource}>
                <Text style={styles.sourceIcon}>{item.sourceIcon}</Text>
                <Text style={styles.sourceName}>{item.source}</Text>
                <Text style={styles.articleDate}>{formatDate(item.pubDate)}</Text>
              </View>
              <Text style={styles.articleTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.articleDescription} numberOfLines={2}>{item.description}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  loadingContainer: { flex: 1, backgroundColor: '#0D0D0D', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#888', fontSize: 16, marginTop: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 4,
  },
  title: { fontSize: 34, fontWeight: '800', color: '#fff' },
  chipContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 4,
  },
  chipActive: { backgroundColor: '#FF6B35' },
  chipEmoji: { fontSize: 14 },
  chipText: { color: '#888', fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  emptyState: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { color: '#666', fontSize: 18, marginTop: 12 },
  emptySubtext: { color: '#444', fontSize: 14, marginTop: 4 },
  articleCard: {
    backgroundColor: '#1A1A1A',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  articleImage: { width: '100%', height: 160, backgroundColor: '#252525' },
  articleImagePlaceholder: {
    width: '100%',
    height: 100,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
  },
  articlePlaceholderEmoji: { fontSize: 36 },
  articleContent: { padding: 14 },
  articleSource: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 6 },
  sourceIcon: { fontSize: 16 },
  sourceName: { color: '#FF6B35', fontSize: 13, fontWeight: '600' },
  articleDate: { color: '#666', fontSize: 12, marginLeft: 'auto' },
  articleTitle: { color: '#fff', fontSize: 17, fontWeight: '700', lineHeight: 22 },
  articleDescription: { color: '#888', fontSize: 14, marginTop: 6, lineHeight: 18 },
});
