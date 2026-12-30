import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, usePathname, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Avatar, Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QuickAddModal } from '../../src/components/AppUI';
import { AiFloatingOrb } from '../../src/components/AiFloatingOrb';
import { SIDEBAR_WIDTH, useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const insets = useSafeAreaInsets();
  const { isDesktop } = useResponsiveLayout();
  const { user, language, setLanguage, themeMode, setThemeMode, logout, t } = useAppStore();

  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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

  const primaryNav = [
    { name: 'index', route: '/(tabs)', match: ['/', '/index'], label: t('overview'), icon: 'view-dashboard-outline', activeIcon: 'view-dashboard' },
    { name: 'transactions', route: '/(tabs)/transactions', match: ['/transactions'], label: t('transactions'), icon: 'swap-vertical', activeIcon: 'swap-vertical-bold' },
    { name: 'wallets', route: '/(tabs)/wallets', match: ['/wallets'], label: t('wallets'), icon: 'wallet-outline', activeIcon: 'wallet' },
    { name: 'statistics', route: '/(tabs)/statistics', match: ['/statistics'], label: t('statistics'), icon: 'chart-donut', activeIcon: 'chart-pie' },
    { name: 'profile', route: '/(tabs)/profile', match: ['/profile'], label: t('profile'), icon: 'account-circle-outline', activeIcon: 'account-circle' },
  ] as const;

  const secondaryNav = [
    { route: '/budget', label: t('budgets'), icon: 'bullseye-arrow' },
    { route: '/savings', label: t('savingsGoals'), icon: 'piggy-bank-outline' },
    { route: '/category', label: t('categories'), icon: 'shape-outline' },
    { route: '/report/monthly', label: 'Báo cáo PDF', icon: 'file-pdf-box' },
    { route: '/settings/recurring', label: t('recurringTransactions'), icon: 'calendar-refresh' },
    { route: '/settings/sync-status', label: 'Đồng bộ SQLite', icon: 'cloud-sync-outline' },
  ] as const;

  const isRouteActive = (matches: readonly string[]) =>
    matches.some((m) => pathname === m || pathname.endsWith(m));

  return (
    <View style={[styles.shell, { backgroundColor: colors.background, flexDirection: isDesktop ? 'row' : 'column' }]}>
      {/* Desktop Left Navigation Sidebar */}
      {isDesktop ? (
        <View
          style={[
            styles.sidebar,
            {
              width: SIDEBAR_WIDTH,
              backgroundColor: colors.surface,
              borderRightColor: colors.border,
            },
          ]}
        >
          <View>
            <View style={styles.sidebarBrand}>
              <LinearGradient colors={['#0F4C81', '#0D9488']} style={styles.sidebarLogo}>
                <MaterialCommunityIcons name="wallet-outline" size={21} color="#FFFFFF" />
              </LinearGradient>
              <View>
                <Text style={[styles.sidebarBrandText, { color: colors.text }]}>SmartExpense</Text>
                <Text style={[styles.sidebarBrandSub, { color: colors.subtext }]}>Quản lý tài chính</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setQuickAddVisible(true)}
              style={{ marginBottom: 20, borderRadius: 12, overflow: 'hidden' }}
            >
              <LinearGradient
                colors={['#0EA5E9', '#6366F1', '#14B8A6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.sidebarCta, { marginBottom: 0 }]}
              >
                <MaterialCommunityIcons name="plus" size={19} color="#FFFFFF" />
                <Text style={styles.sidebarCtaText}>Ghi giao dịch mới</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={[styles.sidebarSectionLabel, { color: colors.muted }]}>MENU CHÍNH</Text>
            <View style={{ gap: 4 }}>
              {primaryNav.map((item) => {
                const active = isRouteActive(item.match);
                return (
                  <TouchableOpacity
                    key={item.name}
                    activeOpacity={0.75}
                    onPress={() => router.replace(item.route as any)}
                    style={[
                      styles.sidebarNavItem,
                      active && { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={(active ? item.activeIcon : item.icon) as any}
                      size={20}
                      color={active ? colors.primary : colors.subtext}
                    />
                    <Text
                      style={[
                        styles.sidebarNavLabel,
                        { color: active ? colors.primary : colors.text, fontWeight: active ? '700' : '600' },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.sidebarSectionLabel, { color: colors.muted, marginTop: 18 }]}>
              KẾ HOẠCH & TIỆN ÍCH
            </Text>
            <View style={{ gap: 2 }}>
              {secondaryNav.map((item) => (
                <TouchableOpacity
                  key={item.route}
                  activeOpacity={0.75}
                  onPress={() => router.push(item.route as any)}
                  style={styles.sidebarNavItem}
                >
                  <MaterialCommunityIcons name={item.icon as any} size={18} color={colors.subtext} />
                  <Text style={[styles.sidebarNavLabel, { color: colors.subtext, fontSize: 13 }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.sidebarFooter, { borderTopColor: colors.border }]}>
            <View style={styles.quickToggles}>
              <TouchableOpacity
                onPress={() => setThemeMode(theme.dark ? 'light' : 'dark', true)}
                style={[styles.toggleMiniBtn, { backgroundColor: colors.surfaceVariant }]}
              >
                <MaterialCommunityIcons
                  name={theme.dark ? 'white-balance-sunny' : 'weather-night'}
                  size={15}
                  color={colors.text}
                />
                <Text style={[styles.toggleMiniText, { color: colors.text }]}>
                  {theme.dark ? 'Sáng' : 'Tối'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setLanguage(language === 'vi' ? 'en' : 'vi', true)}
                style={[styles.toggleMiniBtn, { backgroundColor: colors.surfaceVariant }]}
              >
                <MaterialCommunityIcons name="translate" size={15} color={colors.text} />
                <Text style={[styles.toggleMiniText, { color: colors.text }]}>
                  {language.toUpperCase()}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => router.replace('/(tabs)/profile')}
              style={[styles.userPill, { backgroundColor: colors.background }]}
            >
              {user?.avatar_url ? (
                <Avatar.Image size={34} source={{ uri: user.avatar_url }} />
              ) : (
                <View style={[styles.userAvatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.userAvatarText}>
                    {(user?.full_name || 'TD').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={[styles.userPillName, { color: colors.text }]} numberOfLines={1}>
                  {user?.full_name || 'Người dùng'}
                </Text>
                <Text style={[styles.userPillSub, { color: colors.subtext }]} numberOfLines={1}>
                  @{user?.username || 'user'}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.82}
              disabled={loggingOut}
              onPress={() => setLogoutDialogVisible(true)}
              style={[
                styles.sidebarLogoutBtn,
                { backgroundColor: colors.expenseSurface, borderColor: `${colors.expense}33` },
              ]}
            >
              <MaterialCommunityIcons name="logout" size={16} color={colors.expense} />
              <Text style={[styles.sidebarLogoutText, { color: colors.expense }]}>
                {loggingOut ? 'Đang đăng xuất...' : t('logout')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Main Content Area */}
      <View style={{ flex: 1 }}>
        <Tabs
          screenOptions={{
            headerShown: false,
          }}
          tabBar={
            isDesktop
              ? () => null
              : ({ state }) => (
                  <View
                    style={[
                      styles.mobileTabBar,
                      {
                        backgroundColor: colors.surface,
                        borderTopColor: colors.border,
                        paddingBottom: Math.max(insets.bottom, 8),
                      },
                    ]}
                  >
                    {primaryNav.map((item) => {
                      const routeObj = state.routes.find((r) => r.name === item.name);
                      const isFocused = routeObj ? state.routes[state.index]?.name === item.name : false;

                      return (
                        <TouchableOpacity
                          key={item.name}
                          activeOpacity={0.75}
                          onPress={() => {
                            router.navigate(item.route as any);
                          }}
                          style={styles.mobileTabItem}
                        >
                          <View
                            style={[
                              styles.mobileTabIconPill,
                              isFocused && { backgroundColor: colors.primarySoft },
                            ]}
                          >
                            <MaterialCommunityIcons
                              name={(isFocused ? item.activeIcon : item.icon) as any}
                              size={21}
                              color={isFocused ? colors.primary : colors.muted}
                            />
                          </View>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.mobileTabLabel,
                              {
                                color: isFocused ? colors.primary : colors.subtext,
                                fontWeight: isFocused ? '700' : '500',
                              },
                            ]}
                          >
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )
          }
        >
          <Tabs.Screen name="index" options={{ title: t('overview') }} />
          <Tabs.Screen name="transactions" options={{ title: t('transactions') }} />
          <Tabs.Screen name="wallets" options={{ title: t('wallets') }} />
          <Tabs.Screen name="statistics" options={{ title: t('statistics') }} />
          <Tabs.Screen name="profile" options={{ title: t('profile') }} />
          <Tabs.Screen name="budget" options={{ href: null }} />
        </Tabs>
      </View>

      <QuickAddModal visible={quickAddVisible} onClose={() => setQuickAddVisible(false)} />
      <AiFloatingOrb />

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
  shell: { flex: 1 },
  sidebar: {
    borderRightWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 18,
    justifyContent: 'space-between',
  },
  sidebarBrand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18, paddingHorizontal: 4 },
  sidebarLogo: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  sidebarBrandText: { fontSize: 17, fontWeight: '800', letterSpacing: -0.4 },
  sidebarBrandSub: { fontSize: 11, fontWeight: '600' },
  sidebarCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 12,
    marginBottom: 20,
    ...PremiumTokens.shadow.card,
  },
  sidebarCtaText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  sidebarSectionLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  sidebarNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 11,
  },
  sidebarNavLabel: { fontSize: 13.5 },
  sidebarFooter: { borderTopWidth: 1, paddingTop: 14, gap: 12 },
  quickToggles: { flexDirection: 'row', gap: 8 },
  toggleMiniBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  toggleMiniText: { fontSize: 12, fontWeight: '700' },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 12,
  },
  userAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  userPillName: { fontSize: 13, fontWeight: '700' },
  userPillSub: { fontSize: 11 },
  sidebarLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
  },
  sidebarLogoutText: { fontSize: 12.5, fontWeight: '800' },
  mobileTabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 6,
    ...PremiumTokens.shadow.floating,
  },
  mobileTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  mobileTabIconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
  },
  mobileTabLabel: { fontSize: 10.5 },
});
