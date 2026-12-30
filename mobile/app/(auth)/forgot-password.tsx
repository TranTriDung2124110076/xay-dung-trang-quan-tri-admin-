import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const { t } = useAppStore();

  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSendOtp = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!email.trim()) {
      setErrorMsg('Vui lòng nhập địa chỉ email đã đăng ký.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/auth/forgot-password', { email: email.trim() });
      setSuccessMsg(res.data.message);
      setStep('reset');
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMsg('');
    if (!code.trim() || !password) {
      setErrorMsg('Vui lòng nhập mã OTP 6 số và mật khẩu mới.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/auth/reset-password', {
        email: email.trim(),
        code: code.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      setSuccessMsg(res.data.message);
      setTimeout(() => router.replace('/(auth)/login'), 1200);
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('forgotPassword')} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
            width: '100%',
            maxWidth: 560,
            alignSelf: 'center',
          },
        ]}
      >
        <Card style={styles.card}>
          <Card.Content style={{ gap: 12 }}>
            <TextInput
              mode="outlined"
              label={t('email')}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            {step === 'request' ? (
              <Button mode="contained" onPress={handleSendOtp} loading={loading}>
                {t('sendOtp')}
              </Button>
            ) : (
              <>
                <TextInput
                  mode="outlined"
                  label={t('otpCode')}
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <TextInput
                  mode="outlined"
                  label={t('newPassword')}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
                <TextInput
                  mode="outlined"
                  label={t('confirmPassword')}
                  value={passwordConfirmation}
                  onChangeText={setPasswordConfirmation}
                  secureTextEntry
                />
                <Button mode="contained" onPress={handleResetPassword} loading={loading}>
                  {t('resetPassword')}
                </Button>
              </>
            )}

            {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}
            {successMsg ? (
              <Text style={{ color: '#2E7D32', fontWeight: 'bold' }}>{successMsg}</Text>
            ) : null}
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16 },
  card: { borderRadius: 14 },
});