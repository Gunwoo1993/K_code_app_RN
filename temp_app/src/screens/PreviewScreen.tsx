import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';

export function PreviewScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const { setupType, familyPassphrase, institutionPassphrase } = useApp();
  const isFamily = setupType === 'family';
  const passphrase = isFamily ? familyPassphrase : institutionPassphrase;

  return (
    <View style={styles.screen}>
      <Header title="설정 완료" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Text style={styles.checkIcon}>✓</Text>
        </View>
        <Text style={styles.title}>K코드를 저장했어요!</Text>
        <Text style={styles.sub}>이제 전화가 오면 이렇게 보일 거예요.</Text>

        <View style={styles.phoneMock}>
          <View style={styles.overlay}>
            <View style={styles.overlayEmoji}>
              <Text style={styles.overlayEmojiText}>{isFamily ? '❤️' : '🛡️'}</Text>
            </View>
            <View style={styles.overlayTextWrap}>
              <Text style={styles.overlayLabel}>
                {isFamily ? 'FAMILY SAFE' : 'INSTITUTION SAFE'}
              </Text>
              <Text style={styles.overlayCode} numberOfLines={1}>
                우리 아들 {passphrase || '••••••'}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.doneBtn}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.doneBtnLabel}>완료</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  checkIcon: { fontSize: 32, color: colors.primary },
  title: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  sub: { fontSize: 11, color: colors.textSecondary, marginBottom: 24 },
  phoneMock: {
    width: 200,
    aspectRatio: 9 / 16,
    borderRadius: 32,
    backgroundColor: '#18181b',
    padding: 8,
    marginBottom: 24,
    overflow: 'hidden',
  },
  overlay: {
    position: 'absolute',
    top: 32,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  overlayEmoji: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayEmojiText: { fontSize: 14 },
  overlayLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  overlayTextWrap: { flex: 1 },
  overlayCode: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  doneBtn: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    alignItems: 'center',
  },
  doneBtnLabel: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
});
