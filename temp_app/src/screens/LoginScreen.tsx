import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';
import { loginWithUsername } from '../api/supabase';

export function LoginScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const { persistSession } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isPassVisible, setIsPassVisible] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    if (!username.trim() || !password) return;
    setIsLoading(true);
    const { data, error: loginError } = await loginWithUsername(username.trim(), password);
    setIsLoading(false);
    if (loginError || !data) {
      setError(loginError?.message ?? '로그인에 실패했습니다.');
      return;
    }
    persistSession({
      id: data.id,
      username: data.username,
      full_name: data.full_name ?? null,
      phone: data.phone ?? null,
      family_passphrase: data.family_passphrase ?? null,
      institution_passphrase: data.institution_passphrase ?? null,
    });
    navigation.navigate('Home');
  };

  return (
    <View style={styles.screen}>
      <Header title="로그인" onBack={() => navigation.navigate('Home')} />
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Text style={styles.iconText}>🛡</Text>
        </View>
        <Text style={styles.title}>
          <Text style={styles.titleBrand}>K-Code</Text> 로그인
        </Text>
        <Text style={styles.sub}>K-Code Security Management System</Text>

        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="아이디"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
        />
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!isPassVisible}
          />
          <TouchableOpacity
            onPress={() => setIsPassVisible(!isPassVisible)}
            style={styles.eyeBtn}
          >
            <Text style={styles.eyeText}>{isPassVisible ? '숨기기' : '보기'}</Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity
          onPress={handleLogin}
          disabled={!username || !password || isLoading}
          style={[styles.loginBtn, (!username || !password || isLoading) && styles.loginBtnDisabled]}
        >
          <Text style={styles.loginBtnLabel}>{isLoading ? '로그인 중...' : '로그인'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Signup')}
          style={styles.signupLink}
        >
          <Text style={styles.signupLinkText}>계정이 없으신가요? 회원가입</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>© 2026 K-CODE CORP.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { flex: 1, padding: 24, alignItems: 'center' },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  iconText: { fontSize: 32 },
  title: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  titleBrand: { color: colors.primary },
  sub: { fontSize: 10, color: colors.textMuted, fontWeight: '700', marginBottom: 24 },
  input: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#f4f4f5',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  inputWrap: { width: '100%', position: 'relative', marginBottom: 12 },
  eyeBtn: { position: 'absolute', right: 12, top: 14 },
  eyeText: { fontSize: 12, color: colors.textMuted },
  loginBtn: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  loginBtnDisabled: { backgroundColor: '#e4e4e7' },
  loginBtnLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
  error: { fontSize: 12, color: colors.danger, marginBottom: 8, width: '100%', textAlign: 'center' },
  signupLink: { marginTop: 24, padding: 8 },
  signupLinkText: { fontSize: 12, color: colors.textSecondary },
  footer: { marginTop: 'auto', fontSize: 9, color: colors.textMuted, fontWeight: '700' },
});
