import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useApp } from '../context/AppContext';
import type { RootStackParamList, AppNavigationProp } from '../navigation/AppNavigator';

type Navigation = AppNavigationProp;

type HomeTab = 'family' | 'institution';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<Navigation>();
  const {
    homeTab,
    setHomeTab,
    familyPassphrase,
    institutionPassphrase,
    isEnabled,
    setIsEnabled,
    checkAuth,
    setMenuOpen,
    showResetConfirm,
    setShowResetConfirm,
    resetAll,
  } = useApp();

  const [isPassphraseVisible, setIsPassphraseVisible] = useState(false);
  const activePassphrase = homeTab === 'family' ? familyPassphrase : institutionPassphrase;
  const activeEmoji = homeTab === 'family' ? '❤️' : '🛡️';

  const openSetup = (type: 'family' | 'institution') => {
    checkAuth(() => navigation.navigate('Setup', { setupType: type }));
  };

  const handleToggleProtection = () => {
    checkAuth(() => setIsEnabled(!isEnabled));
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent}>
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            onPress={() => setMenuOpen(true)}
            style={styles.menuButton}
            activeOpacity={0.8}
          >
            <Text style={styles.menuIcon}>≡</Text>
          </TouchableOpacity>
          <Text style={styles.logoText}>K-Code</Text>
        </View>
        <View style={styles.topBarRight}>
          <Text style={styles.toggleLabel}>{isEnabled ? 'ON' : 'OFF'}</Text>
          <TouchableOpacity
            onPress={handleToggleProtection}
            style={[
              styles.toggleTrack,
              isEnabled ? styles.toggleTrackOn : styles.toggleTrackOff,
            ]}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.toggleThumb,
                isEnabled ? styles.toggleThumbOn : styles.toggleThumbOff,
              ]}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainCard}>
        <View style={styles.segmentWrapper}>
          <TouchableOpacity
            onPress={() => checkAuth(() => setHomeTab('family'))}
            style={[
              styles.segmentButton,
              homeTab === 'family' && styles.segmentButtonActive,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                homeTab === 'family' && styles.segmentLabelActive,
              ]}
            >
              가족용
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => checkAuth(() => setHomeTab('institution'))}
            style={[
              styles.segmentButton,
              homeTab === 'institution' && styles.segmentButtonActive,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                homeTab === 'institution' && styles.segmentLabelActive,
              ]}
            >
              기관용
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emojiWrapper}>
          <Text style={styles.emoji}>{activeEmoji}</Text>
        </View>

        {!activePassphrase ? (
          <>
            <Text style={styles.cardTitle}>
              {homeTab === 'family' ? '가족용' : '기관용'} 암호를 설정해 주세요
            </Text>
            <Text style={styles.cardBody}>
              {homeTab === 'family'
                ? '우리 가족만 아는 문구로 보이스피싱을 예방하세요.'
                : '기관 사칭 전화를 방지하기 위한 암호를 설정하세요.'}
            </Text>
            <TouchableOpacity
              onPress={() => openSetup(homeTab)}
              style={[
                styles.primaryButton,
                homeTab === 'family'
                  ? styles.primaryButtonFamily
                  : styles.primaryButtonInstitution,
              ]}
              activeOpacity={0.9}
            >
              <Text style={styles.primaryButtonLabel}>설정하기</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.cardLabel}>
              나의 {homeTab === 'family' ? '가족' : '기관'} 케이코드
            </Text>
            <View style={styles.passphraseRow}>
              <Text style={styles.passphraseText}>
                {isPassphraseVisible ? activePassphrase : '••••••'}
              </Text>
              <TouchableOpacity
                onPress={() => checkAuth(() => setIsPassphraseVisible(!isPassphraseVisible))}
                style={styles.eyeBtn}
              >
                <Text style={styles.eyeText}>{isPassphraseVisible ? '숨기기' : '보기'}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => openSetup(homeTab)}
              style={styles.secondaryButton}
              activeOpacity={0.9}
            >
              <Text style={styles.secondaryButtonLabel}>수정하기</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>설정</Text>
        <TouchableOpacity
          onPress={() => checkAuth(() => setShowResetConfirm(true))}
          activeOpacity={0.7}
        >
          <Text style={styles.sectionReset}>초기화</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.settingsCard}>
        <SettingsRow
          emoji="❤️"
          title={familyPassphrase ? '가족용 K코드 수정' : '가족용 K코드 등록'}
          subtitle="가족끼리만 아는 암호를 설정해요"
          onPress={() => openSetup('family')}
        />
        <SettingsRow
          emoji="🛡️"
          title={institutionPassphrase ? '기관용 K코드 수정' : '기관용 K코드 등록'}
          subtitle="기관 사칭 방지용 암호를 설정해요"
          onPress={() => openSetup('institution')}
        />
        <SettingsRow
          emoji="📱"
          title="가족 연락처 관리"
          subtitle="전화번호와 별칭을 등록해요"
          onPress={() => checkAuth(() => navigation.navigate('Family'))}
        />
        <SettingsRow
          emoji="🏛️"
          title="기관 연락처 관리"
          subtitle="신뢰 기관 번호를 확인해요"
          onPress={() => checkAuth(() => navigation.navigate('Institution'))}
        />
        <SettingsRow
          emoji="🔔"
          title="수신 시뮬레이션"
          subtitle="K코드가 어떻게 보이는지 확인하세요"
          onPress={() => checkAuth(() => navigation.navigate('Simulator'))}
          isLast
        />
      </View>

      {showResetConfirm && (
        <View style={styles.resetCard}>
          <Text style={styles.resetText}>정말 모든 설정을 초기화할까요?</Text>
          <View style={styles.resetRow}>
            <TouchableOpacity onPress={resetAll} style={styles.resetConfirmBtn}>
              <Text style={styles.resetConfirmLabel}>확인</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowResetConfirm(false)}
              style={styles.resetCancelBtn}
            >
              <Text style={styles.resetCancelLabel}>취소</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

type SettingsRowProps = {
  emoji: string;
  title: string;
  subtitle: string;
  onPress: () => void;
  isLast?: boolean;
};

const SettingsRow: React.FC<SettingsRowProps> = ({
  emoji,
  title,
  subtitle,
  onPress,
  isLast,
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={[styles.settingsRow, !isLast && styles.settingsRowDivider]}
  >
    <View style={styles.settingsRowLeft}>
      <View style={styles.settingsEmojiWrapper}>
        <Text style={styles.settingsEmoji}>{emoji}</Text>
      </View>
      <View>
        <Text style={styles.settingsTitle}>{title}</Text>
        <Text style={styles.settingsSubtitle}>{subtitle}</Text>
      </View>
    </View>
    <Text style={styles.settingsChevron}>›</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  topBarLeft: { flexDirection: 'row', alignItems: 'center' },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  menuButton: {
    padding: 6,
    marginRight: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  menuIcon: { fontSize: 14, color: colors.textSecondary },
  logoText: { fontSize: 18, fontWeight: '900', color: colors.primary },
  toggleLabel: { fontSize: 10, fontWeight: '700', color: colors.textMuted },
  toggleTrack: {
    width: 40,
    height: 18,
    borderRadius: 999,
    paddingHorizontal: 2,
    justifyContent: 'center',
  },
  toggleTrackOn: { backgroundColor: colors.primary },
  toggleTrackOff: { backgroundColor: '#d4d4d8' },
  toggleThumb: {
    width: 14,
    height: 14,
    borderRadius: 999,
    backgroundColor: '#fff',
  },
  toggleThumbOn: { alignSelf: 'flex-end' },
  toggleThumbOff: { alignSelf: 'flex-start' },
  mainCard: {
    borderRadius: 20,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  segmentWrapper: {
    flexDirection: 'row',
    backgroundColor: '#e4e4e7',
    borderRadius: 12,
    padding: 2,
    marginBottom: 12,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentButtonActive: { backgroundColor: '#fff' },
  segmentLabel: { fontSize: 11, fontWeight: '700', color: colors.textMuted },
  segmentLabelActive: { color: colors.primary },
  emojiWrapper: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  emoji: { fontSize: 26 },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  cardBody: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  cardLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
    textAlign: 'center',
  },
  passphraseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  passphraseText: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
  eyeBtn: { padding: 4 },
  eyeText: { fontSize: 11, color: colors.textMuted },
  primaryButton: {
    marginTop: 4,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonFamily: { backgroundColor: colors.primaryAlt },
  primaryButtonInstitution: { backgroundColor: colors.primary },
  primaryButtonLabel: { color: '#fff', fontSize: 12, fontWeight: '800' },
  secondaryButton: {
    paddingVertical: 10,
    backgroundColor: '#f4f4f5',
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryButtonLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  sectionReset: { fontSize: 9, fontWeight: '700', color: colors.textMuted },
  settingsCard: {
    borderRadius: 20,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  settingsRowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
  },
  settingsRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingsEmojiWrapper: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  settingsEmoji: { fontSize: 22 },
  settingsTitle: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  settingsSubtitle: { fontSize: 10, color: colors.textSecondary },
  settingsChevron: { fontSize: 18, color: '#d4d4d8' },
  resetCard: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  resetText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.danger,
    textAlign: 'center',
    marginBottom: 8,
  },
  resetRow: { flexDirection: 'row', gap: 8 },
  resetConfirmBtn: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: colors.danger,
    borderRadius: 10,
    alignItems: 'center',
  },
  resetConfirmLabel: { fontSize: 9, fontWeight: '700', color: '#fff' },
  resetCancelBtn: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
  },
  resetCancelLabel: { fontSize: 9, fontWeight: '700', color: colors.textMuted },
});
