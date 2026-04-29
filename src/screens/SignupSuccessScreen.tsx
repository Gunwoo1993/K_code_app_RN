import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';
import { linkFamilyMemberByPhone, searchUserByPhone } from '../api/supabase';

const DEBOUNCE_MS = 500;

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '').trim();
}

export function SignupSuccessScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const { user } = useApp();
  const [familyPhone, setFamilyPhone] = useState('');
  const [linkMessage, setLinkMessage] = useState('');
  const [foundUserId, setFoundUserId] = useState<string | null>(null);
  const [isLinking, setIsLinking] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const raw = familyPhone.trim();
    if (!raw) {
      setLinkMessage('');
      setFoundUserId(null);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      debounceRef.current = null;
      const normalized = normalizePhone(raw);
      if (normalized.length < 10) {
        setLinkMessage('');
        setFoundUserId(null);
        return;
      }
      const { data, error } = await searchUserByPhone(normalized);
      if (error || !data) {
        setLinkMessage('등록된 사용자가 없습니다.');
        setFoundUserId(null);
        return;
      }
      setFoundUserId(data.id);
      setLinkMessage(`연락처로 등록된 사용자: ${data.full_name ?? data.phone ?? '알 수 없음'}`);
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [familyPhone]);

  const handleLinkFamily = async () => {
    if (!user?.id || !foundUserId) return;

    setIsLinking(true);
    const { data, error } = await linkFamilyMemberByPhone(user.id, familyPhone);
    setIsLinking(false);

    if (error || !data) {
      setLinkMessage(error?.message ?? '가족 등록 중 오류가 발생했습니다.');
      return;
    }

    setLinkMessage(`${data.full_name ?? data.phone ?? '가족 사용자'} 등록이 완료되었습니다.`);
  };

  const handleDone = () => {
    navigation.navigate('Home');
  };

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Text style={styles.checkIcon}>✓</Text>
        </View>

        <Text style={styles.title}>회원가입이{'\n'}완료되었습니다!</Text>
        <Text style={styles.sub}>
          이제 케이코드와 함께{'\n'}안전한 통화 환경을 경험해보세요.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>가족 연동하기</Text>
          <Text style={styles.cardSub}>가족의 번호를 입력하면 실시간 보호가 시작됩니다.</Text>
          <TextInput
            style={styles.input}
            value={familyPhone}
            onChangeText={setFamilyPhone}
            placeholder="010-0000-0000"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
          />
          {linkMessage ? <Text style={styles.linkMsg}>{linkMessage}</Text> : null}
          <TouchableOpacity
            onPress={handleLinkFamily}
            disabled={!foundUserId || isLinking}
            style={[styles.linkBtn, (!foundUserId || isLinking) && styles.linkBtnDisabled]}
          >
            <Text style={styles.linkBtnLabel}>
              {isLinking ? '등록 중...' : '가족 등록'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleDone} style={styles.doneBtn}>
          <Text style={styles.doneBtnLabel}>홈으로 가기</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { flex: 1, padding: 32, alignItems: 'center' },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  checkIcon: { fontSize: 40, color: colors.primary },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 32,
  },
  sub: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  card: {
    width: '100%',
    padding: 24,
    backgroundColor: '#f4f4f5',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    marginBottom: 24,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  cardSub: { fontSize: 11, color: colors.textMuted, marginBottom: 16 },
  input: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderRadius: 16,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  linkMsg: { fontSize: 10, marginTop: 8, color: colors.textSecondary },
  linkBtn: {
    marginTop: 12,
    paddingVertical: 12,
    backgroundColor: colors.primary,
    borderRadius: 14,
    alignItems: 'center',
  },
  linkBtnDisabled: { backgroundColor: '#d4d4d8' },
  linkBtnLabel: { fontSize: 12, fontWeight: '700', color: '#fff' },
  doneBtn: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: colors.primary,
    borderRadius: 16,
    alignItems: 'center',
  },
  doneBtnLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
