import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Header } from '../components/Header';
import { colors } from '../theme/colors';
import type { RootStackParamList, AppNavigationProp } from '../navigation/AppNavigator';

type InstitutionDetailRoute = RouteProp<RootStackParamList, 'InstitutionDetail'>;

export function InstitutionDetailScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<InstitutionDetailRoute>();
  const institution = route.params?.institution;

  if (!institution) {
    return (
      <View style={styles.screen}>
        <Header title="기관 상세" onBack={() => navigation.goBack()} />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>기관 정보가 없습니다.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header title={institution.name} onBack={() => navigation.goBack()} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>{institution.emoji}</Text>
          <Text style={styles.heroName}>{institution.name}</Text>
          <Text style={styles.heroSub}>이 기관의 모든 부서 번호는 케이코드가 검증합니다.</Text>
        </View>

        <Text style={styles.sectionLabel}>부서별 연락처</Text>
        <View style={styles.deptList}>
          {institution.departments.map((dept, idx) => (
            <View
              key={idx}
              style={[
                styles.deptRow,
                idx < institution.departments.length - 1 && styles.deptRowBorder,
              ]}
            >
              <View>
                <Text style={styles.deptName}>{dept.name}</Text>
                <Text style={styles.deptNumber}>{dept.number}</Text>
              </View>
              <View style={styles.verified}>
                <Text style={styles.verifiedText}>✓ 검증됨</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 14, color: colors.textMuted },
  hero: { alignItems: 'center', marginBottom: 20 },
  heroEmoji: { fontSize: 32, marginBottom: 4 },
  heroName: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  heroSub: { fontSize: 10, color: colors.textSecondary, marginTop: 4 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  deptList: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  deptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: colors.surface,
  },
  deptRowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSubtle },
  deptName: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  deptNumber: { fontSize: 11, color: colors.primary, fontWeight: '700', marginTop: 2 },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: '#ecfdf5',
    borderRadius: 999,
  },
  verifiedText: { fontSize: 8, fontWeight: '700', color: '#059669' },
});
