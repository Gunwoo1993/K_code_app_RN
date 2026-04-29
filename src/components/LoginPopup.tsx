import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';

export function LoginPopup() {
  const navigation = useNavigation<AppNavigationProp>();
  const { showLoginPopup, setShowLoginPopup } = useApp();

  const goLogin = () => {
    setShowLoginPopup(false);
    navigation.navigate('Login');
  };

  if (!showLoginPopup) return null;

  return (
    <Modal visible={showLoginPopup} transparent animationType="fade">
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={() => setShowLoginPopup(false)}
      />
      <View style={styles.centered}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Text style={styles.iconText}>🔒</Text>
          </View>
          <Text style={styles.title}>로그인이 필요합니다</Text>
          <Text style={styles.body}>
            회원 가입 후 이용하실 수 있습니다.{'\n'}
            지금 바로 케이코드의 안전한{'\n'}보안 서비스를 시작해보세요.
          </Text>
          <TouchableOpacity onPress={goLogin} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnLabel}>로그인하러 가기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowLoginPopup(false)}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryBtnLabel}>나중에 하기</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 32,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  iconText: { fontSize: 32 },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  body: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: colors.primary,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryBtnLabel: { fontSize: 14, fontWeight: '800', color: '#fff' },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnLabel: { fontSize: 14, fontWeight: '700', color: colors.textMuted },
});
