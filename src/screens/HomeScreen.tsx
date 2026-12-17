import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
  Animated,
  TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { fetchAllSources, formatDate, searchArticles } from '../api/news';
import { defaultSources } from '../data/sources';
import { NewsArticle, NewsCategory, CATEGORY_LABELS, CATEGORY_ICONS } from '../types/types';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  navigation: any;
}

const categories: (NewsCategory | 'all')[] = ['all', 'tech', 'science', 'sports', 'culture', 'business'];

function LiveDot() {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.3, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return <Animated.View style={[styles.liveDot, { opacity: pulse }]} />;
}

export default function HomeScreen({ navigation }: Props) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOffline, setIsOffline] = useState(false);
  const [fromCache, setFromCache] = useState(false);

  const loadNews = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    const result = await fetchAllSources(defaultSources);
    setArticles(result.articles);
    setFromCache(result.fromCache);
    setIsOffline(result.fromCache || result.articles.length === 0);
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

  const byCategory = selectedCategory === 'all'
    ? articles
    : articles.filter((a) => a.category === selectedCategory);

  const filtered = searchArticles(byCategory, searchQuery);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF3B30" />
        <Text style={styles.loadingText}>ПОДКЛЮЧЕНИЕ К ЭФИРУ…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.liveRow}>
          <LiveDot />
          <Text style={styles.liveLabel}>ЭФИР</Text>
          <Text style={styles.liveCount}>{filtered.length} СЮЖЕТОВ</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} hitSlop={8} style={styles.profileBtn}>
            <Ionicons name="person-circle-outline" size={22} color="#5A5C61" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Sources')} hitSlop={8} style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={20} color="#5A5C61" />
          </TouchableOpacity>
        </View>
        <Text style={styles.title}>НОВОСТИ</Text>
      </View>

      {isOffline && fromCache && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={14} color="#FF9500" />
          <Text style={styles.offlineText}>ОФФЛАЙН • показан кэш</Text>
        </View>
      )}

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={16} color="#5A5C61" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="ПОИСК…"
          placeholderTextColor="#3A3B3E"
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8} style={styles.searchClear}>
            <Ionicons name="close-circle" size={16} color="#5A5C61" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF3B30" />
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
                  style={[styles.tab, isActive && styles.tabActive]}
                  onPress={() => setSelectedCategory(item)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                    {item === 'all' ? 'ВСЁ' : CATEGORY_LABELS[item as NewsCategory].toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.tabRow}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="radio-outline" size={36} color="#3A3B3E" />
            <Text style={styles.emptyText}>ЭФИР ПУСТ</Text>
            <Text style={styles.emptySubtext}>потяни вниз, чтобы обновить сигнал</Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const isLast = index === filtered.length - 1;
          return (
            <TouchableOpacity
              style={styles.wireRow}
              onPress={() => navigation.navigate('ArticleDetail', { article: item })}
              activeOpacity={0.7}
            >
              <View style={styles.rail}>
                <View style={styles.railDot} />
                {!isLast && <View style={styles.railLine} />}
              </View>

              <View style={styles.wireContent}>
                <View style={styles.metaRow}>
                  <Text style={styles.timestamp}>{formatDate(item.pubDate)}</Text>
                  <View style={styles.sourceTag}>
                    <Text style={styles.sourceTagText}>{item.sourceIcon} {item.source}</Text>
                  </View>
                </View>

                <View style={styles.bodyRow}>
                  <View style={styles.textBlock}>
                    <Text style={styles.headline} numberOfLines={3}>{item.title}</Text>
                    <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                  </View>

                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
                  ) : null}
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0C' },
  loadingContainer: { flex: 1, backgroundColor: '#0A0A0C', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#5A5C61', fontSize: 12, marginTop: 14, letterSpacing: 1.5, fontWeight: '700' },

  // Header / masthead
  header: { paddingHorizontal: 20, paddingTop: 58, paddingBottom: 14 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF3B30' },
  liveLabel: { color: '#FF3B30', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  liveCount: { color: '#4A4C50', fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginLeft: 6 },
  settingsBtn: { marginLeft: 6 },
  profileBtn: { marginLeft: 'auto' },
  title: { color: '#FFFFFF', fontSize: 32, fontWeight: '900', letterSpacing: 0.5, marginTop: 6 },

  // Offline banner
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#1C1508',
    borderWidth: 1,
    borderColor: '#3D2E08',
  },
  offlineText: { color: '#FF9500', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },

  // Search bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: '#141416',
    borderWidth: 1,
    borderColor: '#232326',
    paddingHorizontal: 10,
    height: 36,
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    color: '#F2F2F3',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    paddingVertical: 0,
  },
  searchClear: { marginLeft: 6 },

  // Category tabs — square broadcast buttons
  tabRow: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4, gap: 8 },
  tab: {
    borderWidth: 1,
    borderColor: '#2A2A2D',
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginHorizontal: 2,
  },
  tabActive: { backgroundColor: '#FF3B30', borderColor: '#FF3B30' },
  tabText: { color: '#7A7C81', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  tabTextActive: { color: '#0A0A0C' },

  listContent: { paddingBottom: 24, paddingTop: 6 },

  emptyState: { alignItems: 'center', paddingVertical: 90 },
  emptyText: { color: '#6A6C71', fontSize: 14, fontWeight: '800', letterSpacing: 1.5, marginTop: 14 },
  emptySubtext: { color: '#3A3B3E', fontSize: 12, marginTop: 6 },

  // Wire feed rows
  wireRow: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16 },
  rail: { width: 24, alignItems: 'center' },
  railDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF3B30', marginTop: 4 },
  railLine: { width: 1, flex: 1, backgroundColor: '#232326', marginTop: 6, marginBottom: -16 },
  wireContent: { flex: 1, paddingBottom: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#1C1C1F' },

  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  timestamp: { color: '#5A5C61', fontSize: 11, fontVariant: ['tabular-nums'], fontWeight: '600' },
  sourceTag: { backgroundColor: '#141416', borderWidth: 1, borderColor: '#232326', paddingHorizontal: 6, paddingVertical: 2, marginLeft: 8 },
  sourceTagText: { color: '#9A9CA1', fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },

  bodyRow: { flexDirection: 'row', gap: 12 },
  textBlock: { flex: 1 },
  headline: { color: '#F2F2F3', fontSize: 16, fontWeight: '800', lineHeight: 21 },
  description: { color: '#6A6C71', fontSize: 13, marginTop: 6, lineHeight: 17 },
  thumb: { width: 64, height: 64, backgroundColor: '#141416' },
});