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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Источники</Text>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.subtitle}>
        Включено {enabledCount} из {sources.length}
      </Text>

      <FlatList
        data={sources}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.sourceCard}>
            <Text style={styles.sourceIcon}>{item.icon}</Text>
            <View style={styles.sourceInfo}>
              <Text style={styles.sourceName}>{item.name}</Text>
              <Text style={styles.sourceCategory}>{item.category}</Text>
            </View>
            <Switch
              value={item.enabled}
              onValueChange={() => toggleSource(item.id)}
              trackColor={{ false: '#333', true: '#FF6B35' }}
              thumbColor={item.enabled ? '#fff' : '#888'}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 4,
  },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#888', fontSize: 14, marginHorizontal: 20, marginTop: 8, marginBottom: 4 },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
  },
  sourceIcon: { fontSize: 32, marginRight: 14 },
  sourceInfo: { flex: 1 },
  sourceName: { color: '#fff', fontSize: 17, fontWeight: '700' },
  sourceCategory: { color: '#888', fontSize: 13, marginTop: 2 },
});
