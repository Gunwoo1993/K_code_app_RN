import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';
import type { Contact } from '../types';

export function FamilyScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const { contacts, checkAuth } = useApp();
  const familyContacts = contacts.filter((c) => c.type === 'family');

  const handleAdd = () => {
    checkAuth(() => navigation.navigate('ContactForm', { formType: 'family' }));
  };

  const handleEdit = (contact: Contact) => {
    checkAuth(() =>
      navigation.navigate('ContactForm', {
        formType: 'family',
        contactId: contact.id,
      })
    );
  };

  return (
    <View style={styles.screen}>
      <Header title="가족 등록" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.title}>
            가족 연락처 <Text style={styles.count}>{familyContacts.length}</Text>
          </Text>
          <TouchableOpacity onPress={handleAdd} style={styles.addBtn}>
            <Text style={styles.addBtnLabel}>추가</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {familyContacts.map((contact) => (
            <TouchableOpacity
              key={contact.id}
              onPress={() => handleEdit(contact)}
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
                  {contact.alias ? (
                    <View style={styles.aliasWrap}>
                      <Text style={styles.alias}>{contact.alias}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  count: { color: colors.primary },
  addBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#eff6ff',
    borderRadius: 10,
  },
  addBtnLabel: { fontSize: 12, fontWeight: '700', color: colors.primary },
  list: { flex: 1 },
  listContent: { paddingBottom: 24 },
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
  cardNumber: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  aliasWrap: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#eff6ff',
    borderRadius: 6,
  },
  alias: { fontSize: 9, fontWeight: '700', color: colors.primary },
  chevron: { fontSize: 18, color: '#d4d4d8' },
});
