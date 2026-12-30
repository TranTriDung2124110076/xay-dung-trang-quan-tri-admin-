import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { extractApiError } from '../../src/api/client';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';

export default function LoginScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const insets = useSafeAreaInsets();
  const { isDesktop, horizontalPadding } = useResponsiveLayout();
  const { login, isLoading, t, authNotice, clearAuthNotice } = useAppStore();

  const [username, setUsername] = useState('trantridung');
  const [password, setPassword] = useState('User@123456');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (authNotice) {
      setErrorMsg(authNotice);
    }
  }, [authNotice]);

  const handleLogin = async () => {
    setErrorMsg('');
    clearAuthNotice();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }
    try {
      await login(username.trim(), password);
      router.replace('/(tabs)');
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 24 : 14),
            paddingBottom: Math.max(insets.bottom, 28),
            paddingHorizontal: horizontalPadding,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, { maxWidth: isDesktop ? 920 : 440 }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color={colors.text} />
            <Text style={[styles.backText, { color: colors.text }]}>Quay lại</Text>
          </TouchableOpacity>

          <View style={[styles.authCard, { backgroundColor: colors.surface, borderColor: colors.border }, isDesktop && styles.authCardDesktop]}>
            {isDesktop ? (
              <LinearGradient colors={colors.heroGradient} style={styles.leftBrandPane}>
                <View style={styles.logoMark}>
                  <MaterialCommunityIcons name="wallet-outline" size={28} color="#0F4C81" />
                </View>
                <Text style={styles.paneTitle}>SmartExpense</Text>
                <Text style={styles.paneDesc}>
                  Kiểm soát dòng tiền cá nhân rõ ràng theo từng ví, từng loại tiền tệ và mục tiêu tiết kiệm mỗi tháng.
                </Text>
                <View style={styles.demoBox}>
                  <Text style={styles.demoBoxTitle}>Tài khoản kiểm thử có sẵn</Text>
                  <Text style={styles.demoBoxText}>Tên đăng nhập: trantridung</Text>
                  <Text style={styles.demoBoxText}>Mật khẩu: User@123456</Text>
                </View>
              </LinearGradient>
            ) : null}

            <View style={styles.formPane}>
              {!isDesktop ? (
                <View style={styles.mobileLogoRow}>
                  <LinearGradient colors={['#0F4C81', '#0D9488']} style={styles.mobileLogo}>
                    <MaterialCommunityIcons name="wallet-outline" size={22} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={[styles.mobileBrand, { color: colors.text }]}>SmartExpense</Text>
                </View>
              ) : null}

              <Text style={[styles.title, { color: colors.text }]}>{t('login')}</Text>
              <Text style={[styles.subtitle, { color: colors.subtext }]}>
                Đăng nhập để quản lý ví tiền và đồng bộ dữ liệu tài chính của bạn.
              </Text>

              <View style={{ gap: 12, marginTop: 20 }}>
                <TextInput
                  mode="outlined"
                  label={t('username')}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  outlineStyle={{ borderRadius: 12 }}
                  left={<TextInput.Icon icon="account-outline" />}
                />
                <TextInput
                  mode="outlined"
                  label={t('password')}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                  outlineStyle={{ borderRadius: 12 }}
                  left={<TextInput.Icon icon="lock-outline" />}
                  right={
                    <TextInput.Icon
                      icon={showPass ? 'eye-off-outline' : 'eye-outline'}
                      onPress={() => setShowPass(!showPass)}
                    />
                  }
                />

                <TouchableOpacity
                  onPress={() => router.push('/(auth)/forgot-password')}
                  style={{ alignSelf: 'flex-end' }}
                >
                  <Text style={[styles.linkText, { color: colors.primary }]}>
                    {t('forgotPassword')}?
                  </Text>
                </TouchableOpacity>

                {errorMsg ? (
                  <HelperText type="error" visible style={{ marginTop: -6 }}>
                    {errorMsg}
                  </HelperText>
                ) : null}

                <Button
                  mode="contained"
                  onPress={handleLogin}
                  loading={isLoading}
                  disabled={isLoading}
                  buttonColor={colors.primary}
                  textColor="#FFFFFF"
                  contentStyle={{ height: 50 }}
                  style={{ borderRadius: 14, marginTop: 4 }}
                >
                  {t('login')}
                </Button>

                {!isDesktop ? (
                  <View style={[styles.mobileDemoHint, { backgroundColor: colors.primarySoft }]}>
                    <MaterialCommunityIcons name="information-outline" size={16} color={colors.primary} />
                    <Text style={{ fontSize: 12, color: colors.primary, flex: 1 }}>
                      Tài khoản mẫu: <Text style={{ fontWeight: '800' }}>trantridung</Text> / <Text style={{ fontWeight: '800' }}>User@123456</Text>
                    </Text>
                  </View>
                ) : null}

                <View style={styles.footerRow}>
                  <Text style={{ color: colors.subtext, fontSize: 13 }}>Chưa có tài khoản? </Text>
                  <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                    <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 13 }}>
                      {t('register')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center' },
  container: { width: '100%', alignSelf: 'center', gap: 16 },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  backText: { fontSize: 13, fontWeight: '700' },
  authCard: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    ...PremiumTokens.shadow.soft,
  },
  authCardDesktop: { flexDirection: 'row', minHeight: 490 },
  leftBrandPane: {
    flex: 0.9,
    padding: 32,
    justifyContent: 'space-between',
  },
  logoMark: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paneTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', marginTop: 20, letterSpacing: -0.6 },
  paneDesc: { color: 'rgba(226,232,240,0.85)', fontSize: 14, lineHeight: 22, marginTop: 10 },
  demoBox: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    padding: 14,
    marginTop: 28,
    gap: 4,
  },
  demoBoxTitle: { color: '#34D399', fontSize: 12, fontWeight: '800', marginBottom: 2 },
  demoBoxText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '600' },
  formPane: { flex: 1.1, padding: 26, justifyContent: 'center' },
  mobileLogoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  mobileLogo: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  mobileBrand: { fontSize: 18, fontWeight: '800' },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13.5, lineHeight: 20, marginTop: 6 },
  linkText: { fontSize: 13, fontWeight: '700' },
  mobileDemoHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    marginTop: 4,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
});
