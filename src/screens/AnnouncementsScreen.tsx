import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../components/Header';
import { ANNOUNCEMENTS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';
import type { Announcement } from '../types';

export function AnnouncementsScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const { setSelectedAnnouncement } = useApp();

  const handleItem = (item: Announcement) => {
    setSelectedAnnouncement(item);
    navigation.navigate('AnnouncementDetail', { announcement: item });
  };

  return (
    <View style={styles.screen}>
      <Header title="공지사항" onBack={() => navigation.navigate('Home')} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {ANNOUNCEMENTS.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => handleItem(item)}
            style={styles.card}
            activeOpacity={0.8}
          >
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.cardDate}>{item.date}</Text>
            </View>
            <Text style={styles.cardPreview} numberOfLines={2}>
              {item.content}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  card: {
    padding: 16,
    backgroundColor: '#f4f4f5',
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  cardDate: { fontSize: 10, color: colors.textMuted, marginLeft: 8 },
  cardPreview: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
});
