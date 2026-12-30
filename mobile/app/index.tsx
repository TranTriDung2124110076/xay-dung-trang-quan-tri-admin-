import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiClient } from '../src/api/client';
import { LoadingView } from '../src/components/AppUI';
import { useResponsiveLayout } from '../src/hooks/useResponsiveLayout';
import { useAppStore } from '../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../src/theme';

const HIGHLIGHTS = [
  {
    icon: 'wallet-outline',
    title: 'Đa ví & Đa tiền tệ chuẩn xác',
    desc: 'Hỗ trợ VND, USD, EUR, JPY, KRW và chốt tỷ giá lịch sử tại thời điểm giao dịch.',
  },
  {
    icon: 'cloud-sync-outline',
    title: 'Hoạt động Ngoại tuyến (SQLite)',
    desc: 'Ghi chép ngay cả khi mất mạng, tự động đồng bộ 2 chiều và chống tạo trùng lặp.',
  },
  {
    icon: 'chart-donut',
    title: 'Ngân sách, Tiết kiệm & Báo cáo PDF',
    desc: 'Cảnh báo vượt ngưỡng thông minh, biểu đồ trực quan và xuất báo cáo tháng PDF.',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const insets = useSafeAreaInsets();
  const { isDesktop, horizontalPadding } = useResponsiveLayout();
  const { isHydrated, token, language, setLanguage, t } = useAppStore();
  const [sysStatus, setSysStatus] = useState<{
    status: string;
    database: string;
    currencies_count: number;
    system_categories_count: number;
    exchange_rates_count: number;
  } | null>(null);

  useEffect(() => {
    apiClient
      .get('/system-status')
      .then((res) => setSysStatus(res.data?.data || null))
      .catch(() => setSysStatus(null));
  }, []);

  useEffect(() => {
    if (isHydrated && token) {
      router.replace('/(tabs)');
    }
  }, [isHydrated, token]);

  if (!isHydrated) {
    return (
      <LinearGradient colors={colors.heroGradient} style={styles.splash}>
        <View style={styles.splashLogo}>
          <MaterialCommunityIcons name="wallet-outline" size={38} color="#0F4C81" />
        </View>
        <Text style={styles.splashBrand}>SmartExpense</Text>
        <Text style={styles.splashSub}>Quản lý tài chính cá nhân thông minh</Text>
        <LoadingView />
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 24 : 14),
            paddingBottom: Math.max(insets.bottom, 24),
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.pageWrap, { maxWidth: isDesktop ? 1040 : 480 }]}>
          {/* Top Brand + Language Bar */}
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <LinearGradient colors={['#0F4C81', '#0D9488']} style={styles.brandBadge}>
                <MaterialCommunityIcons name="wallet-outline" size={20} color="#FFFFFF" />
              </LinearGradient>
              <View>
                <Text style={[styles.brandTitle, { color: colors.text }]}>SmartExpense</Text>
                <Text style={[styles.brandSubtitle, { color: colors.subtext }]}>Personal Finance</Text>
              </View>
            </View>

            <View style={[styles.langToggle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {(['vi', 'en'] as const).map((code) => {
                const active = language === code;
                return (
                  <TouchableOpacity
                    key={code}
                    onPress={() => setLanguage(code, false)}
                    style={[
                      styles.langPill,
                      active && { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.langPillText,
                        { color: active ? '#FFFFFF' : colors.subtext },
                      ]}
                    >
                      {code === 'vi' ? 'Tiếng Việt' : 'English'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Main Hero Grid */}
          <View style={[styles.heroGrid, isDesktop && styles.heroGridDesktop]}>
            {/* Left / Top Visual Mockup Card */}
            <LinearGradient
              colors={colors.heroGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.heroVisualCard, isDesktop && { flex: 1.05 }]}
            >
              <View style={styles.glowOne} />
              <View style={styles.glowTwo} />

              <View style={styles.badgePill}>
                <MaterialCommunityIcons name="shield-check-outline" size={14} color="#34D399" />
                <Text style={styles.badgePillText}>OFFLINE-FIRST • MULTI-CURRENCY</Text>
              </View>

              <Text style={styles.heroHeadline}>{t('welcomeTitle')}</Text>
              <Text style={styles.heroLead}>{t('welcomeSubtitle')}</Text>

              {/* Live MySQL System Status Card (100% Real Data from Backend API) */}
              <View style={styles.mockBalanceCard}>
                <View style={styles.mockTop}>
                  <View>
                    <Text style={styles.mockLabel}>Trạng thái hệ thống máy chủ</Text>
                    <Text style={styles.mockValue}>
                      {sysStatus ? 'Đã kết nối hệ thống' : 'Đang kiểm tra máy chủ...'}
                    </Text>
                  </View>
                  <View style={styles.mockChip}>
                    <Text style={styles.mockChipText}>
                      {sysStatus ? `${sysStatus.database.toUpperCase()} • LIVE` : 'API v1'}
                    </Text>
                  </View>
                </View>
                <View style={styles.mockMetrics}>
                  <View style={styles.mockMetricBox}>
                    <Text style={styles.mockMetricLabel}>Tiền tệ hỗ trợ</Text>
                    <Text style={[styles.mockMetricVal, { color: '#34D399' }]}>
                      {sysStatus ? `${sysStatus.currencies_count} loại tiền tệ` : '—'}
                    </Text>
                  </View>
                  <View style={styles.mockMetricBox}>
                    <Text style={styles.mockMetricLabel}>Danh mục & Tỷ giá</Text>
                    <Text style={[styles.mockMetricVal, { color: '#93C5FD' }]}>
                      {sysStatus
                        ? `${sysStatus.system_categories_count} DM • ${sysStatus.exchange_rates_count} TG`
                        : '—'}
                    </Text>
                  </View>
                </View>
              </View>
            </LinearGradient>

            {/* Right / Bottom Highlights & Actions */}
            <View style={[styles.rightColumn, isDesktop && { flex: 0.95 }]}>
              <View style={[styles.featuresCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.featuresHeading, { color: colors.text }]}>
                  Trợ lý tài chính toàn diện cho sinh viên & cá nhân
                </Text>

                <View style={{ gap: 16, marginTop: 14 }}>
                  {HIGHLIGHTS.map((item) => (
                    <View key={item.title} style={styles.featureItem}>
                      <View style={[styles.featureIcon, { backgroundColor: colors.primarySoft }]}>
                        <MaterialCommunityIcons name={item.icon as any} size={20} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.featureTitle, { color: colors.text }]}>{item.title}</Text>
                        <Text style={[styles.featureDesc, { color: colors.subtext }]}>{item.desc}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.ctaWrap}>
                  <TouchableOpacity
                    activeOpacity={0.86}
                    onPress={() => router.push('/(auth)/login')}
                    style={[styles.primaryCta, { backgroundColor: colors.primary }]}
                  >
                    <Text style={styles.primaryCtaText}>{t('login')}</Text>
                    <MaterialCommunityIcons name="arrow-right" size={18} color="#FFFFFF" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => router.push('/(auth)/register')}
                    style={[
                      styles.secondaryCta,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.secondaryCtaText, { color: colors.text }]}>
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
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  splashLogo: {
    width: 78,
    height: 78,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  splashBrand: { color: '#FFFFFF', fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
  splashSub: { color: 'rgba(255,255,255,0.78)', fontSize: 14, marginTop: 6 },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  pageWrap: { width: '100%', alignSelf: 'center', gap: 22 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  brandSubtitle: { fontSize: 11, fontWeight: '600' },
  langToggle: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 12,
    borderWidth: 1,
  },
  langPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  langPillText: { fontSize: 12, fontWeight: '700' },
  heroGrid: { gap: 18 },
  heroGridDesktop: { flexDirection: 'row', alignItems: 'stretch', gap: 24 },
  heroVisualCard: {
    borderRadius: 26,
    padding: 26,
    overflow: 'hidden',
    justifyContent: 'space-between',
    ...PremiumTokens.shadow.floating,
  },
  glowOne: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    top: -60,
    right: -50,
  },
  glowTwo: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    bottom: -50,
    left: -30,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 16,
  },
  badgePillText: { color: '#E2E8F0', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  heroHeadline: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 35,
    letterSpacing: -0.6,
  },
  heroLead: {
    color: 'rgba(226, 232, 240, 0.85)',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 22,
  },
  mockBalanceCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  mockTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  mockLabel: { color: 'rgba(226,232,240,0.8)', fontSize: 12 },
  mockValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  mockChip: {
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  mockChipText: { color: '#E2E8F0', fontSize: 11, fontWeight: '700' },
  mockMetrics: { flexDirection: 'row', gap: 10 },
  mockMetricBox: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
    borderRadius: 12,
    padding: 10,
  },
  mockMetricLabel: { color: 'rgba(226,232,240,0.75)', fontSize: 11 },
  mockMetricVal: { fontSize: 14, fontWeight: '800', marginTop: 3, fontVariant: ['tabular-nums'] },
  rightColumn: { justifyContent: 'center' },
  featuresCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    ...PremiumTokens.shadow.soft,
  },
  featuresHeading: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3, lineHeight: 26 },
  featureItem: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { fontSize: 14, fontWeight: '700' },
  featureDesc: { fontSize: 12.5, lineHeight: 19, marginTop: 2 },
  ctaWrap: { gap: 10, marginTop: 24 },
  primaryCta: {
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryCtaText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryCta: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryCtaText: { fontSize: 14, fontWeight: '700' },
});
