import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  navigation: any;
}

export default function RegisterScreen({ navigation }: Props) {
  const { signUp, session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (session) {
      setSuccess(true);
      const timer = setTimeout(() => {
        navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [session]);

  const handleRegister = async () => {
    if (!email.trim() || !password.trim() || !confirm.trim()) {
      setError('Заполните все поля');
      return;
    }
    if (password !== confirm) {
      setError('Пароли не совпадают');
      return;
    }
    if (password.length < 6) {
      setError('Пароль минимум 6 символов');
      return;
    }
    setLoading(true);
    setError('');
    const result = await signUp(email.trim(), password);
    if (result.error) setError(result.error);
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="person-add-outline" size={48} color="#FF3B30" />
          <Text style={styles.title}>РЕГИСТРАЦИЯ</Text>
          <Text style={styles.subtitle}>Создайте аккаунт для синхронизации</Text>
        </View>

        {success ? (
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.successText}>АККАУНТ СОЗДАН</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#3A3B3E"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <TextInput
          style={styles.input}
          placeholder="Пароль"
          placeholderTextColor="#3A3B3E"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
        />
        <TextInput
          style={styles.input}
          placeholder="Повторите пароль"
          placeholderTextColor="#3A3B3E"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          autoComplete="new-password"
        />

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading} activeOpacity={0.8}>
          {loading ? (
            <ActivityIndicator color="#0A0A0C" />
          ) : (
            <Text style={styles.buttonText}>СОЗДАТЬ АККАУНТ</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.link}>
          <Text style={styles.linkText}>Уже есть аккаунт? Войти</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0C' },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 36 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '900', letterSpacing: 1, marginTop: 12 },
  subtitle: { color: '#5A5C61', fontSize: 13, marginTop: 8, textAlign: 'center' },
  errorBox: {
    backgroundColor: '#2D1215',
    borderWidth: 1,
    borderColor: '#5C1A1F',
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: '#FF453A', fontSize: 13, textAlign: 'center' },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0D2818',
    borderWidth: 1,
    borderColor: '#1B5E20',
    padding: 12,
    marginBottom: 16,
  },
  successText: { color: '#4CAF50', fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  input: {
    backgroundColor: '#141416',
    borderWidth: 1,
    borderColor: '#232326',
    color: '#F2F2F3',
    fontSize: 15,
    padding: 14,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#FF3B30',
    padding: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#0A0A0C', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  link: { alignItems: 'center', marginTop: 16 },
  linkText: { color: '#FF3B30', fontSize: 13, fontWeight: '600' },
});
