import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';

export function SideMenu() {
  const navigation = useNavigation<AppNavigationProp>();
  const {
    isMenuOpen,
    setMenuOpen,
    isLoggedIn,
    user,
    clearSession,
  } = useApp();

  const profileName = user?.full_name || user?.username || '사용자';
  const profilePhone = user?.phone || user?.username || '';

  const closeAndNavigate = (screen: 'Login' | 'Announcements') => {
    setMenuOpen(false);
    navigation.navigate(screen);
  };

  const handleLogout = () => {
    clearSession();
    setMenuOpen(false);
  };

  return (
    <Modal
      visible={isMenuOpen}
      transparent
      animationType="slide"
      onRequestClose={() => setMenuOpen(false)}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={() => setMenuOpen(false)}
      />
      <View style={styles.panel}>
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoEmoji}>🛡</Text>
            </View>
            <View>
              <Text style={styles.logoTitle}>K-Code</Text>
              <Text style={styles.logoSub}>Security System</Text>
            </View>
          </View>
          {isLoggedIn ? (
            <View style={styles.userWrap}>
              <View style={styles.authBadge}>
                <Text style={styles.authBadgeText}>Authenticated</Text>
              </View>
              <Text style={styles.userName}>{profileName}님</Text>
              <Text style={styles.userPhone}>{profilePhone}</Text>
            </View>
          ) : (
            <View style={styles.guestWrap}>
              <Text style={styles.guestText}>로그인 필요</Text>
            </View>
          )}
        </View>

        <View style={styles.menu}>
          {isLoggedIn ? (
            <TouchableOpacity
              onPress={handleLogout}
              style={styles.menuItem}
              activeOpacity={0.8}
            >
              <Text style={styles.menuIcon}>⎋</Text>
              <Text style={styles.menuLabel}>로그아웃</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => closeAndNavigate('Login')}
              style={styles.menuItem}
              activeOpacity={0.8}
            >
              <Text style={styles.menuIcon}>👤</Text>
              <Text style={styles.menuLabel}>로그인</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => closeAndNavigate('Announcements')}
            style={styles.menuItem}
            activeOpacity={0.8}
          >
            <Text style={styles.menuIcon}>🔔</Text>
            <Text style={styles.menuLabel}>앱 공지사항</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2026 K-CODE CORP.</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  panel: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 260,
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
  header: {
    padding: 24,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: { fontSize: 24 },
  logoTitle: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  logoSub: { fontSize: 10, color: colors.textMuted, fontWeight: '700' },
  userWrap: {},
  authBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(37,99,235,0.1)',
    borderRadius: 10,
    marginBottom: 12,
  },
  authBadgeText: { fontSize: 10, fontWeight: '800', color: colors.primary },
  userName: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  userPhone: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  guestWrap: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f4f4f5',
    borderRadius: 10,
  },
  guestText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  menu: { flex: 1, padding: 16 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
  },
  menuIcon: { fontSize: 20 },
  menuLabel: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  footer: {
    padding: 24,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderSubtle,
  },
  footerText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 2,
  },
});
