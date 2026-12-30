import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';

const CURRENCIES = ['VND', 'USD', 'EUR', 'JPY', 'KRW'];

export default function RegisterScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding } = useResponsiveLayout();
  const { register, isLoading, t } = useAppStore();

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [primaryCurrency, setPrimaryCurrency] = useState('VND');
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegister = async () => {
    setErrorMsg('');
    if (!username.trim() || !fullName.trim() || !email.trim() || !password) {
      setErrorMsg('Vui lòng điền đầy đủ các trường bắt buộc (*).');
      return;
    }
    if (password !== passwordConfirm) {
      setErrorMsg('Xác nhận mật khẩu không khớp.');
      return;
    }

    try {
      await register({
        username: username.trim(),
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        password,
        password_confirmation: passwordConfirm,
        primary_currency_code: primaryCurrency,
      });
      router.replace('/(tabs)');
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('register')} subtitle="Khởi tạo tài khoản quản lý chi tiêu cá nhân" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: 540 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FintechCard style={{ padding: 22, gap: 12 }}>
          <TextInput
            mode="outlined"
            label={`${t('username')} *`}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            outlineStyle={{ borderRadius: 12 }}
            left={<TextInput.Icon icon="account-outline" />}
          />
          <TextInput
            mode="outlined"
            label={`${t('fullName')} *`}
            value={fullName}
            onChangeText={setFullName}
            outlineStyle={{ borderRadius: 12 }}
            left={<TextInput.Icon icon="badge-account-outline" />}
          />
          <TextInput
            mode="outlined"
            label={`${t('email')} *`}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            outlineStyle={{ borderRadius: 12 }}
            left={<TextInput.Icon icon="email-outline" />}
          />
          <TextInput
            mode="outlined"
            label={t('phone')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            outlineStyle={{ borderRadius: 12 }}
            left={<TextInput.Icon icon="phone-outline" />}
          />

          <Text style={[styles.fieldLabel, { color: colors.text }]}>
            Tiền tệ chính để quy đổi tổng tài sản
          </Text>
          <View style={styles.currencyRow}>
            {CURRENCIES.map((code) => {
              const active = primaryCurrency === code;
              return (
                <TouchableOpacity
                  key={code}
                  onPress={() => setPrimaryCurrency(code)}
                  style={[
                    styles.currencyPill,
                    {
                      backgroundColor: active ? colors.primary : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.currencyText, { color: active ? '#FFFFFF' : colors.text }]}>
                    {code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            mode="outlined"
            label={`${t('password')} * (≥ 8 ký tự, hoa/thường/số)`}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            outlineStyle={{ borderRadius: 12 }}
            left={<TextInput.Icon icon="lock-outline" />}
          />
          <TextInput
            mode="outlined"
            label={`${t('confirmPassword')} *`}
            value={passwordConfirm}
            onChangeText={setPasswordConfirm}
            secureTextEntry
            outlineStyle={{ borderRadius: 12 }}
            left={<TextInput.Icon icon="lock-check-outline" />}
          />

          {errorMsg ? <HelperText type="error" visible>{errorMsg}</HelperText> : null}

          <Button
            mode="contained"
            onPress={handleRegister}
            loading={isLoading}
            disabled={isLoading}
            buttonColor={colors.primary}
            textColor="#FFFFFF"
            contentStyle={{ height: 50 }}
            style={{ borderRadius: 14, marginTop: 6 }}
          >
            {t('register')}
          </Button>

          <TouchableOpacity
            onPress={() => router.replace('/(auth)/login')}
            style={styles.loginBack}
          >
            <Text style={{ color: colors.subtext, fontSize: 13 }}>Đã có tài khoản? </Text>
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 13 }}>{t('login')}</Text>
          </TouchableOpacity>
        </FintechCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingVertical: 12, paddingBottom: 36 },
  fieldLabel: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  currencyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  currencyPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  currencyText: { fontSize: 13, fontWeight: '700' },
  loginBack: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
});
