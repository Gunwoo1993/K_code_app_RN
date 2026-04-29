import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';
import type { Contact } from '../types';

const UNKNOWN_CONTACT: Contact = {
  id: 'unknown',
  name: '모르는 번호',
  number: '010-0000-0000',
  type: 'family',
  emoji: '❓',
};

export function SimulatorScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const {
    contacts,
    checkAuth,
    startSimulation,
    stopSimulation,
    isSimulating,
    simulatedCaller,
    familyPassphrase,
    institutionPassphrase,
    setupType,
  } = useApp();

  const handleStart = (contact: Contact) => {
    checkAuth(() => startSimulation(contact));
  };

  const activePassphrase = setupType === 'family' ? familyPassphrase : institutionPassphrase;

  return (
    <View style={styles.screen}>
      <Header title="테스트 해보기" onBack={() => navigation.goBack()} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title}>가상 전화를{'\n'}걸어보세요</Text>
        <Text style={styles.sub}>실제로 어떻게 보이는지 미리 확인할 수 있어요.</Text>

        {contacts.map((contact) => (
          <TouchableOpacity
            key={contact.id}
            onPress={() => handleStart(contact)}
            style={styles.card}
            activeOpacity={0.8}
          >
            <View style={styles.cardLeft}>
              <View style={styles.emojiBox}>
                <Text style={styles.emoji}>{contact.emoji}</Text>
              </View>
              <View>
                <Text style={styles.cardName}>{contact.name}</Text>
                <Text style={styles.cardNumber}>{contact.number}</Text>
              </View>
            </View>
            <Text style={styles.phoneIcon}>📞</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          onPress={() => handleStart(UNKNOWN_CONTACT)}
          style={[styles.card, styles.cardUnknown]}
        >
          <View style={styles.cardLeft}>
            <View style={styles.emojiBox}>
              <Text style={styles.emoji}>❓</Text>
            </View>
            <View>
              <Text style={styles.cardName}>미등록 번호</Text>
              <Text style={styles.cardNumber}>010-0000-0000</Text>
            </View>
          </View>
          <Text style={styles.phoneIconMuted}>📞</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={isSimulating} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          {simulatedCaller && simulatedCaller.id !== 'unknown' && (
            <View style={styles.kcodeOverlay}>
              <View style={styles.kcodeIcon}>
                <Text style={styles.kcodeIconText}>🛡</Text>
              </View>
              <View style={styles.kcodeTextWrap}>
                <Text style={styles.kcodeLabel}>K-CODE SAFE</Text>
                <Text style={styles.kcodeCode} numberOfLines={1}>
                  {simulatedCaller.name}{' '}
                  <Text style={styles.kcodeHighlight}>{activePassphrase || '장미123'}</Text>
                </Text>
              </View>
            </View>
          )}

          <View style={styles.callCenter}>
            <View style={styles.callAvatar}>
              <Text style={styles.callAvatarEmoji}>{simulatedCaller?.emoji ?? '❓'}</Text>
            </View>
            <Text style={styles.callName}>{simulatedCaller?.name ?? ''}</Text>
            <Text style={styles.callNumber}>{simulatedCaller?.number ?? ''}</Text>
            <View style={styles.callingBadge}>
              <Text style={styles.callingText}>Calling...</Text>
            </View>
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity onPress={stopSimulation} style={styles.rejectBtn}>
              <Text style={styles.btnIcon}>✕</Text>
              <Text style={styles.btnLabel}>거절</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={stopSimulation} style={styles.answerBtn}>
              <Text style={styles.btnIcon}>📞</Text>
              <Text style={styles.btnLabel}>응답</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  sub: { fontSize: 11, color: colors.textSecondary, marginBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardUnknown: { opacity: 0.7 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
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
  cardName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  cardNumber: { fontSize: 10, color: colors.textMuted },
  phoneIcon: { fontSize: 18, color: colors.primary },
  phoneIconMuted: { fontSize: 18, color: colors.textMuted },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#0c0c0c',
    justifyContent: 'space-between',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  kcodeOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  kcodeIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kcodeIconText: { fontSize: 20 },
  kcodeTextWrap: { flex: 1 },
  kcodeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 2,
  },
  kcodeCode: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  kcodeHighlight: { color: colors.primary },
  callCenter: { alignItems: 'center' },
  callAvatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  callAvatarEmoji: { fontSize: 48 },
  callName: { fontSize: 24, fontWeight: '700', color: '#fff', marginBottom: 8 },
  callNumber: { fontSize: 18, color: colors.textMuted, marginBottom: 24 },
  callingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 999,
  },
  callingText: { fontSize: 10, fontWeight: '700', color: '#d4d4d8', letterSpacing: 2 },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  rejectBtn: {
    alignItems: 'center',
    gap: 8,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.danger,
    justifyContent: 'center',
  },
  answerBtn: {
    alignItems: 'center',
    gap: 8,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#22c55e',
    justifyContent: 'center',
  },
  btnIcon: { fontSize: 28, color: '#fff' },
  btnLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
});
