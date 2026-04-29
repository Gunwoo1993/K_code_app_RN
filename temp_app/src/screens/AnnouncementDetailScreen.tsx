import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { RootStackParamList, AppNavigationProp } from '../navigation/AppNavigator';

type AnnouncementDetailRoute = RouteProp<RootStackParamList, 'AnnouncementDetail'>;

export function AnnouncementDetailScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<AnnouncementDetailRoute>();
  const announcement = route.params?.announcement;

  if (!announcement) {
    return (
      <View style={styles.screen}>
        <Header title="공지사항 상세" onBack={() => navigation.goBack()} />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>공지 내용이 없습니다.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header title="공지사항 상세" onBack={() => navigation.navigate('Announcements')} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.badge}>Announcement</Text>
        <Text style={styles.title}>{announcement.title}</Text>
        <Text style={styles.date}>{announcement.date}</Text>

        <View style={styles.divider} />

        <Text style={styles.body}>{announcement.content}</Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Announcements')}
          style={styles.backBtn}
        >
          <Text style={styles.backBtnLabel}>목록으로 돌아가기</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  content: { padding: 24, paddingBottom: 32 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 14, color: colors.textMuted },
  badge: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
  date: { fontSize: 11, color: colors.textMuted, marginBottom: 24 },
  divider: { height: 1, backgroundColor: colors.borderSubtle, marginBottom: 24 },
  body: { fontSize: 14, color: colors.textSecondary, lineHeight: 22, marginBottom: 40 },
  backBtn: {
    paddingVertical: 16,
    backgroundColor: '#f4f4f5',
    borderRadius: 16,
    alignItems: 'center',
  },
  backBtnLabel: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },
});
