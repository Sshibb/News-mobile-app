import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { defaultSources } from '../data/sources';
import { NewsSource } from '../types/types';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  navigation: any;
}

export default function SourcesScreen({ navigation }: Props) {
  const [sources, setSources] = useState<NewsSource[]>(defaultSources);

  const toggleSource = (id: string) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const enabledCount = sources.filter((s) => s.enabled).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>ИСТОЧНИКИ</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.subtitleRow}>
        <Text style={styles.subtitle}>
          ВКЛЮЧЕНО <Text style={styles.subtitleAccent}>{enabledCount}</Text> ИЗ {sources.length}
        </Text>
      </View>

      <FlatList
        data={sources}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.sourceRow}>
            <View style={[styles.statusDot, item.enabled && styles.statusDotActive]} />
            <Text style={styles.sourceIcon}>{item.icon}</Text>
            <View style={styles.sourceInfo}>
              <Text style={styles.sourceName}>{item.name}</Text>
              <Text style={styles.sourceCategory}>{item.category.toUpperCase()}</Text>
            </View>
            <Switch
              value={item.enabled}
              onValueChange={() => toggleSource(item.id)}
              trackColor={{ false: '#232326', true: '#FF3B30' }}
              thumbColor={item.enabled ? '#fff' : '#5A5C61'}
              ios_backgroundColor="#232326"
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0C' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 58,
    paddingBottom: 10,
  },
  title: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 1.5 },
  subtitleRow: { paddingHorizontal: 20, marginTop: 10, marginBottom: 8 },
  subtitle: { color: '#5A5C61', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  subtitleAccent: { color: '#FF3B30' },
  listContent: { paddingTop: 8, paddingBottom: 24 },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1C1C1F',
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2A2A2D', marginRight: 14 },
  statusDotActive: { backgroundColor: '#FF3B30' },
  sourceIcon: { fontSize: 26, marginRight: 14 },
  sourceInfo: { flex: 1 },
  sourceName: { color: '#F2F2F3', fontSize: 16, fontWeight: '700' },
  sourceCategory: { color: '#5A5C61', fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginTop: 3 },
});