import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Avatar, Button, Dialog, HelperText, Portal, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';
import { appendImageToFormData } from '../../src/utils/upload';

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { isDesktop, horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { user, language, setLanguage, themeMode, setThemeMode, hydrateApp, logout, t } = useAppStore();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setLogoutDialogVisible(false);
      router.replace('/(auth)/login');
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const res = await apiClient.put('/profile', {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
      });
      setMsg(res.data.message);
      await hydrateApp();
      setEditing(false);
    } catch (e: any) {
      setErr(extractApiError(e));
    } finally {
      setSaving(false);
    }
  };

  const handlePickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const formData = new FormData();
    await appendImageToFormData(formData, 'avatar', asset, 'avatar.jpg');

    try {
      await apiClient.post('/profile/avatar', formData);
      await hydrateApp();
      setMsg('Đã cập nhật ảnh đại diện thành công.');
    } catch (e: any) {
      setErr(extractApiError(e));
    }
  };

  const financeMenu = [
    { title: t('budgets'), desc: 'Thiết lập hạn mức chi tiêu & cảnh báo', icon: 'bullseye-arrow', color: colors.warning, bg: colors.warningSurface, route: '/budget' },
    { title: t('savingsGoals'), desc: 'Theo dõi mục tiêu tích lũy & đóng góp', icon: 'piggy-bank-outline', color: colors.income, bg: colors.incomeSurface, route: '/savings' },
    { title: t('categories'), desc: 'Danh mục mặc định & danh mục cá nhân', icon: 'shape-outline', color: colors.transfer, bg: colors.transferSurface, route: '/category' },
    { title: t('recurringTransactions'), desc: 'Thu/chi lặp lại định kỳ chống trùng', icon: 'calendar-refresh', color: colors.primary, bg: colors.primarySoft, route: '/settings/recurring' },
    { title: 'Báo cáo tháng & Xuất PDF', desc: 'Tạo và chia sẻ báo cáo tài chính PDF', icon: 'file-pdf-box', color: colors.expense, bg: colors.expenseSurface, route: '/report/monthly' },
  ];

  const systemMenu = [
    { title: t('currencyManagement'), desc: `Tiền tệ chính hiện tại: ${user?.primary_currency?.code || 'VND'}`, icon: 'currency-usd', color: '#059669', bg: colors.incomeSurface, route: '/settings/currencies' },
    { title: t('exchangeRateManagement'), desc: 'Bảng tỷ giá quy đổi & lịch sử tỷ giá', icon: 'swap-horizontal-circle-outline', color: '#0F4C81', bg: colors.primarySoft, route: '/settings/exchange-rates' },
    { title: t('syncStatus'), desc: 'Cơ sở dữ liệu SQLite ngoại tuyến & giải quyết xung đột', icon: 'cloud-sync-outline', color: '#4F46E5', bg: colors.transferSurface, route: '/settings/sync-status' },
    { title: t('settings'), desc: 'Đổi mật khẩu, quản lý thiết bị đăng nhập, thông báo', icon: 'cog-outline', color: '#64748B', bg: colors.surfaceVariant, route: '/settings' },
  ];

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('profile')} showBack={false} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth + horizontalPadding * 2,
            paddingBottom: isDesktop ? 40 : 100,
          },
        ]}
      >
        {/* Profile Hero Card */}
        <LinearGradient colors={colors.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.85} style={styles.avatarWrap}>
              {user?.avatar_url ? (
                <Avatar.Image size={68} source={{ uri: user.avatar_url }} />
              ) : (
                <Avatar.Text
                  size={68}
                  label={(user?.full_name || 'TD').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
                  style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                  color="#FFFFFF"
                />
              )}
              <View style={styles.cameraDot}>
                <MaterialCommunityIcons name="camera" size={13} color="#0F172A" />
              </View>
            </TouchableOpacity>

            <View style={{ flex: 1 }}>
              <Text style={styles.heroName}>{user?.full_name || 'Người dùng'}</Text>
              <Text style={styles.heroSub}>@{user?.username} • {user?.email}</Text>
              <View style={styles.heroBadges}>
                <View style={styles.heroChip}>
                  <Text style={styles.heroChipText}>Tiền tệ: {user?.primary_currency?.code || 'VND'}</Text>
                </View>
                <View style={styles.heroChip}>
                  <Text style={styles.heroChipText}>{language === 'vi' ? 'Tiếng Việt' : 'English'}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setEditing(!editing)}
              style={styles.editToggleBtn}
            >
              <MaterialCommunityIcons name={editing ? 'close' : 'pencil-outline'} size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Quick Appearance & Language Strip */}
        <View style={styles.quickPrefsRow}>
          <FintechCard style={styles.prefCard}>
            <Text style={[styles.prefLabel, { color: colors.subtext }]}>Ngôn ngữ</Text>
            <View style={styles.prefPills}>
              {(['vi', 'en'] as const).map((code) => {
                const active = language === code;
                return (
                  <TouchableOpacity
                    key={code}
                    onPress={() => setLanguage(code, true)}
                    style={[
                      styles.miniPill,
                      { backgroundColor: active ? colors.primary : colors.surfaceVariant },
                    ]}
                  >
                    <Text style={[styles.miniPillText, { color: active ? '#FFFFFF' : colors.text }]}>
                      {code === 'vi' ? 'Tiếng Việt' : 'English'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </FintechCard>

          <FintechCard style={styles.prefCard}>
            <Text style={[styles.prefLabel, { color: colors.subtext }]}>Giao diện</Text>
            <View style={styles.prefPills}>
              {(['light', 'dark', 'system'] as const).map((mode) => {
                const active = themeMode === mode;
                return (
                  <TouchableOpacity
                    key={mode}
                    onPress={() => setThemeMode(mode, true)}
                    style={[
                      styles.miniPill,
                      { backgroundColor: active ? colors.primary : colors.surfaceVariant },
                    ]}
                  >
                    <Text style={[styles.miniPillText, { color: active ? '#FFFFFF' : colors.text }]}>
                      {mode === 'light' ? 'Sáng' : mode === 'dark' ? 'Tối' : 'Auto'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </FintechCard>
        </View>

        {/* Collapsible Edit Profile Form */}
        {editing ? (
          <FintechCard style={{ marginBottom: 14, gap: 10 }}>
            <Text style={[styles.groupTitle, { color: colors.text, marginBottom: 4 }]}>
              Chỉnh sửa thông tin cá nhân
            </Text>
            <TextInput mode="outlined" label={t('fullName')} value={fullName} onChangeText={setFullName} outlineStyle={{ borderRadius: 12 }} />
            <TextInput mode="outlined" label={t('email')} value={email} onChangeText={setEmail} outlineStyle={{ borderRadius: 12 }} />
            <TextInput mode="outlined" label={t('phone')} value={phone} onChangeText={setPhone} outlineStyle={{ borderRadius: 12 }} />
            {err ? <HelperText type="error">{err}</HelperText> : null}
            <Button mode="contained" buttonColor={colors.primary} textColor="#FFFFFF" onPress={handleSaveProfile} loading={saving} style={{ borderRadius: 12 }}>
              {t('save')}
            </Button>
          </FintechCard>
        ) : null}

        {msg ? (
          <View style={[styles.successToast, { backgroundColor: colors.incomeSurface }]}>
            <MaterialCommunityIcons name="check-circle" size={18} color={colors.income} />
            <Text style={{ color: colors.income, fontWeight: '700', fontSize: 13 }}>{msg}</Text>
          </View>
        ) : null}

        {/* Grouped Menu Grids */}
        <View style={[styles.menuGrid, isDesktop && styles.menuGridDesktop]}>
          <View style={isDesktop ? { flex: 1 } : undefined}>
            <Text style={[styles.groupHeading, { color: colors.subtext }]}>QUẢN LÝ TÀI CHÍNH</Text>
            <FintechCard padded={false}>
              {financeMenu.map((item, idx) => (
                <TouchableOpacity
                  key={item.route}
                  activeOpacity={0.75}
                  onPress={() => router.push(item.route as any)}
                  style={[
                    styles.menuRow,
                    idx < financeMenu.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={[styles.menuIconBox, { backgroundColor: item.bg }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={20} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.menuTitle, { color: colors.text }]}>{item.title}</Text>
                    <Text style={[styles.menuDesc, { color: colors.subtext }]}>{item.desc}</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
                </TouchableOpacity>
              ))}
            </FintechCard>
          </View>

          <View style={isDesktop ? { flex: 1 } : undefined}>
            <Text style={[styles.groupHeading, { color: colors.subtext }]}>HỆ THỐNG & ĐỒNG BỘ</Text>
            <FintechCard padded={false}>
              {systemMenu.map((item, idx) => (
                <TouchableOpacity
                  key={item.route}
                  activeOpacity={0.75}
                  onPress={() => router.push(item.route as any)}
                  style={[
                    styles.menuRow,
                    idx < systemMenu.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={[styles.menuIconBox, { backgroundColor: item.bg }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={20} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.menuTitle, { color: colors.text }]}>{item.title}</Text>
                    <Text style={[styles.menuDesc, { color: colors.subtext }]}>{item.desc}</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
                </TouchableOpacity>
              ))}
            </FintechCard>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.82}
          disabled={loggingOut}
          onPress={() => setLogoutDialogVisible(true)}
          style={[styles.logoutBtn, { backgroundColor: colors.expenseSurface, borderColor: `${colors.expense}33` }]}
        >
          <MaterialCommunityIcons name="logout" size={18} color={colors.expense} />
          <Text style={[styles.logoutText, { color: colors.expense }]}>
            {loggingOut ? 'Đang đăng xuất...' : t('logout')}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Portal>
        <Dialog
          visible={logoutDialogVisible}
          onDismiss={() => !loggingOut && setLogoutDialogVisible(false)}
          style={{ backgroundColor: colors.surface, borderRadius: 18, maxWidth: 420, alignSelf: 'center', width: '90%' }}
        >
          <Dialog.Title style={{ color: colors.text, fontWeight: '800', fontSize: 18 }}>
            Xác nhận đăng xuất
          </Dialog.Title>
          <Dialog.Content>
            <Text style={{ color: colors.subtext, fontSize: 14, lineHeight: 20 }}>
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản {user?.username ? `@${user.username}` : 'hiện tại'} không?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button textColor={colors.subtext} disabled={loggingOut} onPress={() => setLogoutDialogVisible(false)}>
              {t('cancel')}
            </Button>
            <Button
              mode="contained"
              buttonColor={colors.expense}
              textColor="#FFFFFF"
              loading={loggingOut}
              disabled={loggingOut}
              onPress={handleConfirmLogout}
              style={{ borderRadius: 10 }}
            >
              {t('logout')}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 4 },
  heroCard: { borderRadius: 22, padding: 20, marginBottom: 14, ...PremiumTokens.shadow.floating },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarWrap: { position: 'relative' },
  cameraDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroName: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  heroSub: { color: 'rgba(226,232,240,0.82)', fontSize: 12.5, marginTop: 2 },
  heroBadges: { flexDirection: 'row', gap: 6, marginTop: 8 },
  heroChip: { backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  heroChipText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  editToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickPrefsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  prefCard: { flex: 1, minWidth: 210, padding: 14, gap: 8 },
  prefLabel: { fontSize: 12, fontWeight: '700' },
  prefPills: { flexDirection: 'row', gap: 6 },
  miniPill: { flex: 1, paddingVertical: 7, borderRadius: 9, alignItems: 'center' },
  miniPillText: { fontSize: 12, fontWeight: '700' },
  groupTitle: { fontSize: 15, fontWeight: '800' },
  successToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  menuGrid: { gap: 16 },
  menuGridDesktop: { flexDirection: 'row', alignItems: 'flex-start', gap: 20 },
  groupHeading: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginBottom: 8, paddingHorizontal: 4 },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 15 },
  menuIconBox: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 14, fontWeight: '700' },
  menuDesc: { fontSize: 12, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 22,
  },
  logoutText: { fontSize: 14, fontWeight: '800' },
});
