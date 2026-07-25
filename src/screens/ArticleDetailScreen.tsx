import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { NewsArticle } from '../types/types';
import { formatDate } from '../api/news';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';

interface Props {
  navigation: any;
  route: any;
}

export default function ArticleDetailScreen({ navigation, route }: Props) {
  const article: NewsArticle = route.params.article;

  const openLink = async () => {
    if (article.link) {
      await WebBrowser.openBrowserAsync(article.link);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {article.imageUrl && (
        <Image source={{ uri: article.imageUrl }} style={styles.image} />
      )}

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={openLink}>
          <Ionicons name="open-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.sourceRow}>
          <Text style={styles.sourceIcon}>{article.sourceIcon}</Text>
          <Text style={styles.sourceName}>{article.source}</Text>
          <Text style={styles.date}>{formatDate(article.pubDate)}</Text>
        </View>

        <Text style={styles.title}>{article.title}</Text>

        {article.description && (
          <Text style={styles.description}>{article.description}</Text>
        )}

        <TouchableOpacity style={styles.readButton} onPress={openLink} activeOpacity={0.8}>
          <Ionicons name="open-outline" size={20} color="#fff" />
          <Text style={styles.readButtonText}>Читать полностью</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={20} color="#888" />
          <Text style={styles.infoText}>
            Источник: {article.source}. Нажмите кнопку выше чтобы перейти к оригиналу.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  image: { width: '100%', height: 250, backgroundColor: '#1A1A1A' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 8,
    ...StyleSheet.absoluteFill,
    height: 100,
  },
  backButton: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    padding: 8,
  },
  content: { padding: 20 },
  sourceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 },
  sourceIcon: { fontSize: 20 },
  sourceName: { color: '#FF6B35', fontSize: 15, fontWeight: '700' },
  date: { color: '#666', fontSize: 14, marginLeft: 'auto' },
  title: { color: '#fff', fontSize: 26, fontWeight: '800', lineHeight: 32 },
  description: { color: '#aaa', fontSize: 16, marginTop: 16, lineHeight: 24 },
  readButton: {
    flexDirection: 'row',
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
  },
  readButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 14,
    marginTop: 20,
    gap: 10,
    alignItems: 'flex-start',
  },
  infoText: { color: '#888', fontSize: 13, flex: 1, lineHeight: 18 },
});
