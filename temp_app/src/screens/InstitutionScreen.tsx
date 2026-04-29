import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';
import type { Institution } from '../types';

export function InstitutionScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const { institutionDB, searchQuery, setSearchQuery, checkAuth, setSelectedInstitution } = useApp();

  const filtered = institutionDB.filter(
    (inst) =>
      inst.name.includes(searchQuery) ||
      inst.departments.some((d) => d.name.includes(searchQuery))
  );

  const openSetup = () => {
    checkAuth(() => navigation.navigate('Setup', { setupType: 'institution' }));
  };

  const openDetail = (inst: Institution) => {
    checkAuth(() => {
      setSelectedInstitution(inst);
      navigation.navigate('InstitutionDetail', { institution: inst });
    });
  };

  return (
    <View style={styles.screen}>
      <Header title="기관 관리" onBack={() => navigation.goBack()} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={openSetup} style={styles.setupCard}>
          <View style={styles.setupLeft}>
            <View style={styles.emojiBox}>
              <Text style={styles.emoji}>🛡️</Text>
            </View>
            <View>
              <Text style={styles.setupTitle}>기관용 케이코드 관리</Text>
              <Text style={styles.setupSub}>기관 전화 수신 시 안심 문구 설정</Text>
            </View>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>◆</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="기관 또는 부서 검색"
            placeholderTextColor={colors.textMuted}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.searchClear}>
              <Text style={styles.searchClearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionLabel}>등록된 신뢰 기관</Text>
        {filtered.map((inst) => (
          <TouchableOpacity
            key={inst.id}
            onPress={() => openDetail(inst)}
            style={styles.card}
            activeOpacity={0.8}
          >
            <View style={styles.cardLeft}>
              <View style={styles.emojiBox}>
                <Text style={styles.emoji}>{inst.emoji}</Text>
              </View>
              <View>
                <Text style={styles.cardName}>{inst.name}</Text>
                <Text style={styles.cardCategory}>{inst.category}</Text>
              </View>
            </View>
            <View style={styles.cardRight}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>부서 {inst.departments.length}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerIcon}>ℹ</Text>
          <Text style={styles.footerText}>
            기관의 경우, 기관에서 제공한 전화번호 DB를 통해 검증합니다. 전화번호가 변경될 수도 있으니, 의심스러운 상황에서는 전화를 끊고 케이코드팀에 문의해주세요.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  setupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  setupLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emojiBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  emoji: { fontSize: 20 },
  setupTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  setupSub: { fontSize: 10, color: colors.textMuted },
  chevron: { fontSize: 18, color: '#d4d4d8' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: { fontSize: 14, color: colors.primary, marginRight: 8 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  searchClear: { padding: 4 },
  searchClearText: { fontSize: 12, color: colors.textMuted },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: 6,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  cardCategory: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  cardRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#eff6ff',
    borderRadius: 6,
  },
  badgeText: { fontSize: 9, fontWeight: '700', color: colors.primary },
  footer: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    marginTop: 16,
  },
  footerIcon: { fontSize: 14, color: colors.primary },
  footerText: {
    flex: 1,
    fontSize: 10,
    color: colors.textSecondary,
    lineHeight: 16,
  },
});
