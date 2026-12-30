import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, IconButton, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { triggerImmediateLocalNotification } from '../../src/services/notificationService';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';

export default function SettingsScreen() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { language, setLanguage, themeMode, setThemeMode, t } = useAppStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [notiMsg, setNotiMsg] = useState('');
  const [devices, setDevices] = useState<any[]>([]);

  const loadDevices = async () => {
    try {
      const res = await apiClient.get('/devices');
      setDevices(res.data.data || []);
    } catch {}
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handleChangePassword = async () => {
    setPwErr('');
    setPwMsg('');
    try {
      const res = await apiClient.put('/auth/password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setPwMsg(res.data.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwErr(extractApiError(err));
    }
  };

  const handleTestNotification = async () => {
    setNotiMsg('');
    if (Platform.OS === 'web') {
      setNotiMsg('Đã kích hoạt nhắc nhở ghi chép chi tiêu thành công (trên Mobile sẽ hiện thông báo hệ thống).');
      return;
    }
    await triggerImmediateLocalNotification(
      'Nhắc nhở ghi chép chi tiêu',
      'Đừng quên ghi lại các khoản thu chi hôm nay trên SmartExpense nhé!'
    );
    setNotiMsg('Đã gửi thông báo nhắc nhở cục bộ.');
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('settings')}
        subtitle="Ngôn ngữ, giao diện, bảo mật và thiết bị đăng nhập"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        {/* 1. Ngôn ngữ */}
        <FintechCard style={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>1. {t('languageSetting')}</Text>
          <View style={styles.pillRow}>
            {([
              { code: 'vi', label: t('vietnamese'), icon: 'translate' },
              { code: 'en', label: t('english'), icon: 'web' },
            ] as const).map((item) => {
              const active = language === item.code;
              return (
                <TouchableOpacity
                  key={item.code}
                  onPress={() => setLanguage(item.code, true)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.surfaceVariant,
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={item.icon as any}
                    size={16}
                    color={active ? colors.primary : colors.subtext}
                  />
                  <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '700', fontSize: 13 }}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </FintechCard>

        {/* 2. Giao diện */}
        <FintechCard style={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>2. {t('themeSetting')}</Text>
          <View style={styles.pillRow}>
            {([
              { key: 'light', label: t('themeLight'), icon: 'white-balance-sunny' },
              { key: 'dark', label: t('themeDark'), icon: 'weather-night' },
              { key: 'system', label: t('themeSystem'), icon: 'cellphone-cog' },
            ] as const).map((item) => {
              const active = themeMode === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setThemeMode(item.key, true)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.surfaceVariant,
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={item.icon as any}
                    size={16}
                    color={active ? colors.primary : colors.subtext}
                  />
                  <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '700', fontSize: 13 }}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </FintechCard>

        {/* 3. Nhắc nhở */}
        <FintechCard style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            3. Nhắc nhở ghi chép chi tiêu
          </Text>
          {notiMsg ? (
            <Text style={{ color: colors.income, fontWeight: '600', fontSize: 13 }}>{notiMsg}</Text>
          ) : null}
          <Button
            mode="outlined"
            icon="bell-ring-outline"
            textColor={colors.primary}
            style={{ borderColor: colors.border, borderRadius: 12 }}
            onPress={handleTestNotification}
          >
            Gửi thử thông báo nhắc nhở ngay
          </Button>
        </FintechCard>

        {/* 4. Đổi mật khẩu */}
        <FintechCard style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>4. Đổi mật khẩu bảo mật</Text>
          <TextInput
            mode="outlined"
            label={t('currentPassword')}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
          />
          <TextInput
            mode="outlined"
            label={t('newPassword')}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
          <TextInput
            mode="outlined"
            label={t('confirmPassword')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />
          {pwErr ? <HelperText type="error">{pwErr}</HelperText> : null}
          {pwMsg ? (
            <Text style={{ color: colors.income, fontWeight: '700', fontSize: 13 }}>{pwMsg}</Text>
          ) : null}
          <Button
            mode="contained"
            buttonColor={colors.primary}
            textColor="#FFFFFF"
            style={{ borderRadius: 12 }}
            onPress={handleChangePassword}
          >
            Cập nhật mật khẩu
          </Button>
        </FintechCard>

        {/* 5. Thiết bị đăng nhập */}
        <FintechCard style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            5. Quản lý thiết bị đăng nhập ({devices.length})
          </Text>
          {devices.map((d, idx) => {
            const isWebSession = /chrome|edge|firefox|safari|web/i.test(d.device_name || '');
            const displayPlatform = isWebSession
              ? 'Web'
              : d.platform === 'ios'
                ? 'iOS'
                : 'Android';
            return (
            <View
              key={d.id}
              style={[
                styles.deviceRow,
                { borderTopColor: colors.border, borderTopWidth: idx === 0 ? 0 : 1 },
              ]}
            >
              <View style={[styles.devIcon, { backgroundColor: colors.surfaceVariant }]}>
                <MaterialCommunityIcons
                  name={isWebSession ? 'laptop' : d.platform === 'ios' ? 'apple' : 'cellphone-link'}
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: colors.text, fontSize: 14 }}>
                  {d.device_name} {d.is_current ? '(Thiết bị này)' : ''}
                </Text>
                <Text style={{ color: colors.subtext, fontSize: 12, marginTop: 2 }}>
                  IP: {d.ip_address} • Nền tảng: {displayPlatform}
                </Text>
              </View>
              {!d.is_current && d.is_active ? (
                <IconButton
                  icon="logout-variant"
                  iconColor={colors.expense}
                  onPress={async () => {
                    await apiClient.delete(`/devices/${d.id}`);
                    loadDevices();
                  }}
                />
              ) : null}
            </View>
            );
          })}
        </FintechCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  deviceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  devIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
