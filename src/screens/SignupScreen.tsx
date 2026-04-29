import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import type { AppNavigationProp } from '../navigation/AppNavigator';
import { checkUsernameAvailable, registerWithUsername } from '../api/supabase';

export function SignupScreen() {
  const navigation = useNavigation<AppNavigationProp>();
  const { persistSession } = useApp();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [isUsernameVerified, setIsUsernameVerified] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isPassVisible, setIsPassVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validateUsername = (value: string) => /^[a-zA-Z0-9_]{3,20}$/.test(value);

  const handleUsernameCheck = async () => {
    if (!validateUsername(username)) {
      setUsernameError('아이디는 영문/숫자/언더바 3~20자입니다.');
      setIsUsernameVerified(false);
      return;
    }
    setUsernameError('');
    const { available, error } = await checkUsernameAvailable(username.trim());
    if (error) {
      setUsernameError(error.message || '확인 중 오류가 발생했습니다.');
      setIsUsernameVerified(false);
      return;
    }
    if (!available) {
      setUsernameError('이미 사용 중인 아이디입니다.');
      setIsUsernameVerified(false);
      return;
    }
    setIsUsernameVerified(true);
  };

  const handleNext = async () => {
    if (step === 1) {
      if (!isUsernameVerified) return;
    }
    if (step === 2) {
      if (!password || !passwordConfirm) {
        setPasswordError('비밀번호를 입력해주세요.');
        return;
      }
      if (password !== passwordConfirm) {
        setPasswordError('비밀번호가 일치하지 않습니다.');
        return;
      }
      setPasswordError('');
    }
    if (step === 4) {
      setSubmitError('');
      setIsSubmitting(true);
      const { data, error } = await registerWithUsername(
        username.trim(),
        password,
        name.trim() || undefined,
        phone.trim() || undefined
      );
      setIsSubmitting(false);
      if (error || !data) {
        setSubmitError(error?.message ?? '가입 처리 중 오류가 발생했습니다.');
        return;
      }
      persistSession({
        id: data.id,
        username: data.username,
        full_name: data.full_name ?? null,
        phone: data.phone ?? null,
        family_passphrase: data.family_passphrase ?? null,
        institution_passphrase: data.institution_passphrase ?? null,
      });
      navigation.navigate('SignupSuccess');
      return;
    }
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
    else navigation.navigate('Home');
  };

  return (
    <View style={styles.screen}>
      <Header title="회원가입" onBack={handleBack} />
      <View style={styles.progressWrap}>
        <View style={[styles.progressBar, { width: `${(step / 4) * 100}%` }]} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {step === 1 && (
          <>
            <Text style={styles.title}>아이디를{'\n'}입력해주세요</Text>
            <Text style={styles.sub}>로그인 아이디로 사용됩니다.</Text>
            <View style={styles.row}>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={(v) => {
                  setUsername(v);
                  setIsUsernameVerified(false);
                }}
                placeholder="아이디"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={handleUsernameCheck} style={styles.checkBtn}>
                <Text style={styles.checkBtnLabel}>확인</Text>
              </TouchableOpacity>
            </View>
            {usernameError ? <Text style={styles.error}>{usernameError}</Text> : null}
            {isUsernameVerified ? <Text style={styles.success}>사용 가능한 아이디입니다.</Text> : null}
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.title}>비밀번호를{'\n'}설정해주세요</Text>
            <Text style={styles.sub}>특수문자/조합 제약 없이 입력 가능합니다.</Text>
            <View style={styles.field}>
              <Text style={styles.label}>비밀번호</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="비밀번호 입력"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!isPassVisible}
                />
                <TouchableOpacity
                  onPress={() => setIsPassVisible(!isPassVisible)}
                  style={styles.eyeBtn}
                >
                  <Text style={styles.eyeText}>{isPassVisible ? '숨기기' : '보기'}</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>비밀번호 확인</Text>
              <TextInput
                style={styles.input}
                value={passwordConfirm}
                onChangeText={setPasswordConfirm}
                placeholder="비밀번호 다시 입력"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!isPassVisible}
              />
            </View>
            {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}
          </>
        )}

        {step === 3 && (
          <>
            <Text style={styles.title}>이름과 연락처를{'\n'}입력해주세요</Text>
            <View style={styles.field}>
              <Text style={styles.label}>이름</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="이름"
                placeholderTextColor={colors.textMuted}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>전화번호</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="010-0000-0000"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />
            </View>
          </>
        )}

        {step === 4 && (
          <>
            <Text style={styles.title}>가입을 완료할까요?</Text>
            <Text style={styles.sub}>아이디: {username}</Text>
            <Text style={styles.sub}>이름: {name || '-'}</Text>
            <Text style={styles.sub}>전화: {phone || '-'}</Text>
            {submitError ? <Text style={styles.error}>{submitError}</Text> : null}
          </>
        )}

        <TouchableOpacity
          onPress={handleNext}
          style={styles.nextBtn}
          disabled={step === 4 && isSubmitting}
        >
          <Text style={styles.nextBtnLabel}>
            {step === 4 ? (isSubmitting ? '처리 중...' : '가입 완료') : '다음'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  progressWrap: { height: 4, backgroundColor: '#f4f4f5' },
  progressBar: { height: '100%', backgroundColor: colors.primary },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  title: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  sub: { fontSize: 11, color: colors.textSecondary, marginBottom: 16 },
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
  inputRow: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 12, top: 14 },
  eyeText: { fontSize: 12, color: colors.textMuted },
  row: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  checkBtn: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: '#18181b',
    borderRadius: 12,
    justifyContent: 'center',
  },
  checkBtnLabel: { fontSize: 10, fontWeight: '700', color: '#fff' },
  error: { fontSize: 10, color: colors.danger, marginBottom: 8 },
  success: { fontSize: 10, color: colors.success, marginBottom: 8 },
  nextBtn: {
    marginTop: 24,
    paddingVertical: 14,
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextBtnLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
