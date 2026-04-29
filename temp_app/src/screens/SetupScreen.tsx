import React, { useEffect } from 'react';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { RootStackParamList, AppNavigationProp } from '../navigation/AppNavigator';

type SetupRoute = RouteProp<RootStackParamList, 'Setup'>;

const FAMILY_EXAMPLES = ['장미꽃12', '강아지33', '푸른바다', '행복한우리집'];
const INSTITUTION_EXAMPLES = ['안전기관', '검증완료', '신뢰번호', '공식연락'];

export function SetupScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<SetupRoute>();
  const { setupType, setSetupType, tempPassphrase, setTempPassphrase, savePassphrase, familyPassphrase, institutionPassphrase } = useApp();
  const type = route.params?.setupType ?? setupType;
  const isFamily = type === 'family';

  useEffect(() => {
    setSetupType(type);
    setTempPassphrase(isFamily ? familyPassphrase : institutionPassphrase);
  }, [type]);

  const examples = isFamily ? FAMILY_EXAMPLES : INSTITUTION_EXAMPLES;

  const handleSave = async () => {
    if (!tempPassphrase.trim()) return;
    await savePassphrase();
    navigation.navigate('Preview');
  };

  return (
    <View style={styles.screen}>
      <Header
        title={`${isFamily ? '가족용' : '기관용'} K코드 등록`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.emojiBox}>
            <Text style={styles.emoji}>{isFamily ? '❤️' : '🛡️'}</Text>
          </View>
          <Text style={styles.heroTitle}>
            {isFamily ? '가족끼리만 아는' : '기관 사칭 방지용'}
            {'\n'}나만의 암호를 정해주세요
          </Text>
          <Text style={styles.heroSub}>
            {isFamily
              ? '설정한 문구는 가족 연락처로 전화가 올 때만\n화면 상단에 안전하게 표시됩니다.'
              : '설정한 문구는 기관 연락처로 전화가 올 때만\n화면 상단에 안전하게 표시됩니다.'}
          </Text>
        </View>

        <View style={styles.inputWrap}>
          <TextInput
            style={[styles.input, isFamily ? styles.inputFamily : styles.inputInstitution]}
            value={tempPassphrase}
            onChangeText={setTempPassphrase}
            placeholder="예: 우리집 강아지 초코"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
          />
          {tempPassphrase.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={() => setTempPassphrase('')}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.examples}>
          <Text style={styles.examplesLabel}>추천 예시</Text>
          <View style={styles.chips}>
            {examples.map((ex) => (
              <TouchableOpacity
                key={ex}
                onPress={() => setTempPassphrase(ex)}
                style={[
                  styles.chip,
                  tempPassphrase === ex && (isFamily ? styles.chipFamilyActive : styles.chipInstActive),
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    tempPassphrase === ex && (isFamily ? styles.chipTextFamily : styles.chipTextInst),
                  ]}
                >
                  {ex}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.previewBox}>
          <Text style={styles.previewLabel}>미리보기</Text>
          <View style={styles.previewCard}>
            <View style={styles.previewEmojiBox}>
              <Text style={styles.previewEmoji}>{isFamily ? '❤️' : '🛡️'}</Text>
            </View>
            <Text style={styles.previewText} numberOfLines={1}>
              {tempPassphrase || '나만의 암호'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSave}
          disabled={!tempPassphrase.trim()}
          style={[styles.saveBtn, isFamily ? styles.saveBtnFamily : styles.saveBtnInst, !tempPassphrase.trim() && styles.saveBtnDisabled]}
        >
          <Text style={styles.saveBtnLabel}>저장하기</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  hero: { marginBottom: 20 },
  emojiBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emoji: { fontSize: 20 },
  heroTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
    lineHeight: 24,
  },
  heroSub: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  inputWrap: { position: 'relative', marginBottom: 16 },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    fontSize: 18,
    fontWeight: '700',
    backgroundColor: '#f4f4f5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputFamily: {},
  inputInstitution: {},
  clearBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -14,
    padding: 6,
    borderRadius: 999,
    backgroundColor: '#e4e4e7',
  },
  clearText: { fontSize: 14, color: colors.surface },
  examples: { marginBottom: 20 },
  examplesLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  chipFamilyActive: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  chipInstActive: { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
  chipTextFamily: { color: '#dc2626' },
  chipTextInst: { color: colors.primary },
  previewBox: { marginBottom: 24 },
  previewLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  previewEmojiBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewEmoji: { fontSize: 18 },
  previewText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnFamily: { backgroundColor: colors.primaryAlt },
  saveBtnInst: { backgroundColor: colors.primary },
  saveBtnDisabled: { backgroundColor: '#e4e4e7' },
  saveBtnLabel: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
