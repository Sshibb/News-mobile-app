import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { loadReadingHistory } from '../api/sync';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Props {
  navigation: any;
}

interface HistoryItem {
  article_id: string;
  title: string;
  source: string;
  read_at: string;
}

export default function ProfileScreen({ navigation }: Props) {
  const { user, signOut } = useAuth();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadReadingHistory(user.id).then((data) => {
        setHistory(data);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleSignOut = async () => {
    await AsyncStorage.multiRemove(['cached_articles', 'cached_articles_time']);
    await signOut();
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(diff / 3600000);
    if (mins < 60) return `${mins} мин назад`;
    if (hrs < 24) return `${hrs} ч назад`;
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>ПРОФИЛЬ</Text>
        <View style={{ width: 22 }} />
      </View>

      {user ? (
        <>
          <View style={styles.userCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.email?.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userEmail}>{user.email}</Text>
              <Text style={styles.userStatus}>аккаунт активен</Text>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Ionicons name="time-outline" size={14} color="#5A5C61" />
            <Text style={styles.sectionTitle}>ИСТОРИЯ ПРОЧИТАННОГО</Text>
          </View>

          {loading ? (
            <ActivityIndicator size="small" color="#FF3B30" style={{ marginTop: 20 }} />
          ) : history.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Пока ничего не прочитано</Text>
            </View>
          ) : (
            <FlatList
              data={history}
              keyExtractor={(item) => item.article_id}
              renderItem={({ item }) => (
                <View style={styles.historyRow}>
                  <View style={styles.historyDot} />
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.historyMeta}>{item.source} · {formatTime(item.read_at)}</Text>
                  </View>
                </View>
              )}
              contentContainerStyle={styles.historyList}
            />
          )}

          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={18} color="#FF453A" />
            <Text style={styles.logoutText}>ВЫЙТИ</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.guestState}>
          <Ionicons name="person-outline" size={48} color="#3A3B3E" />
          <Text style={styles.guestTitle}>НЕТ АККАУНТА</Text>
          <Text style={styles.guestSubtitle}>Войдите, чтобы синхронизировать настройки и историю</Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.8}
          >
            <Text style={styles.loginButtonText}>ВОЙТИ</Text>
          </TouchableOpacity>
        </View>
      )}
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

  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    backgroundColor: '#141416',
    borderWidth: 1,
    borderColor: '#232326',
    gap: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#0A0A0C', fontSize: 18, fontWeight: '800' },
  userInfo: { flex: 1 },
  userEmail: { color: '#F2F2F3', fontSize: 15, fontWeight: '700' },
  userStatus: { color: '#4CAF50', fontSize: 11, fontWeight: '700', marginTop: 2, letterSpacing: 0.5 },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 8,
  },
  sectionTitle: { color: '#5A5C61', fontSize: 11, fontWeight: '700', letterSpacing: 1 },

  historyList: { paddingBottom: 16 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1C1C1F',
    gap: 12,
  },
  historyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FF3B30', marginTop: 5 },
  historyInfo: { flex: 1 },
  historyTitle: { color: '#F2F2F3', fontSize: 14, fontWeight: '600', lineHeight: 19 },
  historyMeta: { color: '#5A5C61', fontSize: 11, fontWeight: '600', marginTop: 4 },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: '#3A3B3E', fontSize: 13, fontWeight: '600' },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#3D1518',
    backgroundColor: '#1C0D0F',
  },
  logoutText: { color: '#FF453A', fontSize: 13, fontWeight: '800', letterSpacing: 1 },

  guestState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  guestTitle: { color: '#6A6C71', fontSize: 14, fontWeight: '800', letterSpacing: 1.5, marginTop: 16 },
  guestSubtitle: { color: '#3A3B3E', fontSize: 13, textAlign: 'center', marginTop: 8 },
  loginButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 32,
    paddingVertical: 14,
    marginTop: 24,
  },
  loginButtonText: { color: '#0A0A0C', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
});
