import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { NewsArticle } from '../types/types';
import { formatDate } from '../api/news';
import { useAuth } from '../contexts/AuthContext';
import { trackArticleRead } from '../api/sync';
import { summarizeArticle } from '../api/gemini';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  navigation: any;
  route: any;
}

export default function ArticleDetailScreen({ navigation, route }: Props) {
  const article: NewsArticle = route.params.article;
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (user) {
      trackArticleRead(user.id, article.id, article.title, article.source, article.category);
    }
  }, []);

  const handleSummarize = async () => {
    if (showSummary) { setShowSummary(false); return; }
    setSummaryLoading(true);
    setShowSummary(true);
    const text = await summarizeArticle(article.title, article.description, article.source);
    setSummary(text);
    setSummaryLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle} numberOfLines={1}>{article.source}</Text>
        <TouchableOpacity
          style={[styles.iconButton, showSummary && styles.iconButtonActive]}
          onPress={handleSummarize}
        >
          <Ionicons name={showSummary ? 'bulb' : 'bulb-outline'} size={20} color={showSummary ? '#0A0A0C' : '#FF3B30'} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => webViewRef.current?.reload()}>
          <Ionicons name="refresh-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {showSummary && (
        <View style={styles.summaryContainer}>
          <ScrollView style={styles.summaryScroll}>
            <View style={styles.summaryHeader}>
              <Ionicons name="bulb" size={14} color="#FF3B30" />
              <Text style={styles.summaryLabel}>AI СУММАРИЗАЦИЯ</Text>
            </View>
            {summaryLoading ? (
              <ActivityIndicator size="small" color="#FF3B30" style={{ marginVertical: 16 }} />
            ) : (
              <Text style={styles.summaryText}>{summary}</Text>
            )}
          </ScrollView>
        </View>
      )}

      <View style={styles.contentArea}>
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#FF3B30" />
            <Text style={styles.loadingText}>ЗАГРУЗКА…</Text>
          </View>
        )}

        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="cloud-offline-outline" size={40} color="#3A3B3E" />
            <Text style={styles.errorTitle}>НЕ УДАЛОСЬ ЗАГРУЗИТЬ</Text>
            <Text style={styles.errorText}>{article.title}</Text>
            <View style={styles.errorMeta}>
              <Text style={styles.errorTimestamp}>{formatDate(article.pubDate)}</Text>
              <Text style={styles.errorSource}>{article.sourceIcon} {article.source}</Text>
            </View>
            {article.description ? (
              <Text style={styles.errorDescription}>{article.description}</Text>
            ) : null}
          </View>
        ) : (
          <WebView
            ref={webViewRef}
            source={{ uri: article.link }}
            style={{ flex: 1 }}
            onLoadStart={() => { setLoading(true); setError(false); }}
            onLoadEnd={() => setLoading(false)}
            onError={() => { setLoading(false); setError(true); }}
            onHttpError={() => { setLoading(false); setError(true); }}
            startInLoadingState={false}
            sharedCookiesEnabled
            javaScriptEnabled
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0C' },
  contentArea: { flex: 1 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 10,
    backgroundColor: '#0A0A0C',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1C1C1F',
    zIndex: 10,
  },
  topBarTitle: { color: '#7A7C81', fontSize: 13, fontWeight: '700', flex: 1, textAlign: 'center' },
  iconButton: {
    backgroundColor: '#141416',
    borderWidth: 1,
    borderColor: '#232326',
    padding: 8,
    marginHorizontal: 2,
  },
  iconButtonActive: {
    backgroundColor: '#FF3B30',
    borderColor: '#FF3B30',
  },

  summaryContainer: {
    backgroundColor: '#0D1117',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1C1C1F',
    maxHeight: 200,
  },
  summaryScroll: { padding: 16 },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  summaryLabel: { color: '#FF3B30', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  summaryText: { color: '#C9CDD3', fontSize: 14, lineHeight: 21 },

  loadingOverlay: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0C',
  },
  loadingText: { color: '#5A5C61', fontSize: 11, marginTop: 12, letterSpacing: 1.5, fontWeight: '700' },

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  errorTitle: {
    color: '#6A6C71',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 16,
  },
  errorText: {
    color: '#F2F2F3',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
  },
  errorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  errorTimestamp: { color: '#5A5C61', fontSize: 12, fontWeight: '600' },
  errorSource: { color: '#9A9CA1', fontSize: 12, fontWeight: '700' },
  errorDescription: {
    color: '#7A7C81',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 16,
  },
});
