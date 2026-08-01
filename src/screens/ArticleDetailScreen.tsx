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
      {article.imageUrl ? (
        <Image source={{ uri: article.imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imagePlaceholderEmoji}>{article.sourceIcon}</Text>
        </View>
      )}

      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={openLink}>
          <Ionicons name="open-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={styles.timestamp}>{formatDate(article.pubDate)}</Text>
          <View style={styles.sourceTag}>
            <Text style={styles.sourceTagText}>{article.sourceIcon} {article.source}</Text>
          </View>
        </View>

        <Text style={styles.title}>{article.title}</Text>

        {article.description && (
          <Text style={styles.description}>{article.description}</Text>
        )}

        <TouchableOpacity style={styles.readButton} onPress={openLink} activeOpacity={0.8}>
          <Ionicons name="open-outline" size={18} color="#0A0A0C" />
          <Text style={styles.readButtonText}>ЧИТАТЬ ПОЛНОСТЬЮ</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <View style={styles.infoRail} />
          <Ionicons name="information-circle-outline" size={18} color="#5A5C61" style={styles.infoIcon} />
          <Text style={styles.infoText}>
            Источник: {article.source}. Нажмите кнопку выше, чтобы перейти к оригиналу.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0C' },
  image: { width: '100%', height: 250, backgroundColor: '#141416' },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#141416',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderEmoji: { fontSize: 48 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 8,
    ...StyleSheet.absoluteFill,
    height: 100,
  },
  iconButton: {
    backgroundColor: 'rgba(10,10,12,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 8,
  },
  content: { padding: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  timestamp: { color: '#5A5C61', fontSize: 12, fontVariant: ['tabular-nums'], fontWeight: '600' },
  sourceTag: { backgroundColor: '#141416', borderWidth: 1, borderColor: '#232326', paddingHorizontal: 8, paddingVertical: 3, marginLeft: 10 },
  sourceTagText: { color: '#9A9CA1', fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  title: { color: '#F2F2F3', fontSize: 25, fontWeight: '800', lineHeight: 31 },
  description: { color: '#8A8D93', fontSize: 16, marginTop: 16, lineHeight: 24 },
  readButton: {
    flexDirection: 'row',
    backgroundColor: '#FF3B30',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 28,
  },
  readButtonText: { color: '#0A0A0C', fontSize: 14, fontWeight: '800', letterSpacing: 0.8 },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#141416',
    borderWidth: 1,
    borderColor: '#232326',
    padding: 14,
    marginTop: 20,
    gap: 10,
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  infoRail: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: '#FF3B30' },
  infoIcon: { marginLeft: 4 },
  infoText: { color: '#7A7C81', fontSize: 13, flex: 1, lineHeight: 18 },
});