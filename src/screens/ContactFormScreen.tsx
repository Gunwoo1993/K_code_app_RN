import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { RootStackParamList, AppNavigationProp } from '../navigation/AppNavigator';

type ContactFormRoute = RouteProp<RootStackParamList, 'ContactForm'>;

export function ContactFormScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<ContactFormRoute>();
  const { formType = 'family', contactId } = route.params ?? {};
  const { contacts, addOrUpdateContact, deleteContact } = useApp();

  const editingContact = contactId ? contacts.find((c) => c.id === contactId) : null;
  const [name, setName] = React.useState(editingContact?.name ?? '');
  const [number, setNumber] = React.useState(editingContact?.number ?? '');
  const [alias, setAlias] = React.useState(editingContact?.alias ?? '');

  React.useEffect(() => {
    if (editingContact) {
      setName(editingContact.name);
      setNumber(editingContact.number);
      setAlias(editingContact.alias ?? '');
    }
  }, [editingContact?.id]);

  const handleSave = () => {
    if (!name.trim() || !number.trim()) return;
    addOrUpdateContact({ name: name.trim(), number: number.trim(), alias: alias.trim() }, formType, contactId);
    navigation.goBack();
  };

  const handleDelete = () => {
    if (editingContact) {
      deleteContact(editingContact.id);
      navigation.goBack();
    }
  };

  return (
    <View style={styles.screen}>
      <Header
        title={editingContact ? '연락처 수정' : '연락처 추가'}
        onBack={() => navigation.goBack()}
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.field}>
          <Text style={styles.label}>이름</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="이름을 입력하세요"
            placeholderTextColor={colors.textMuted}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>전화번호</Text>
          <TextInput
            style={styles.input}
            value={number}
            onChangeText={setNumber}
            placeholder="010-0000-0000"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>별칭 (관계)</Text>
          <TextInput
            style={styles.input}
            value={alias}
            onChangeText={setAlias}
            placeholder="예: 우리 아들, 딸"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <TouchableOpacity
          onPress={handleSave}
          disabled={!name.trim() || !number.trim()}
          style={[styles.saveBtn, (!name.trim() || !number.trim()) && styles.saveBtnDisabled]}
        >
          <Text style={styles.saveBtnLabel}>저장하기</Text>
        </TouchableOpacity>

        {editingContact && (
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <Text style={styles.deleteBtnLabel}>삭제하기</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  field: { marginBottom: 16 },
  label: { fontSize: 10, fontWeight: '700', color: colors.textMuted, marginBottom: 6 },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#f4f4f5',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  saveBtn: {
    paddingVertical: 14,
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnDisabled: { backgroundColor: '#e4e4e7' },
  saveBtnLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
  deleteBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  deleteBtnLabel: { fontSize: 12, fontWeight: '700', color: colors.danger },
});
