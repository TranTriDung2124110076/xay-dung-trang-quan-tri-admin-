import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Badge, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EmptyState,
  FintechCard,
  OfflineSyncBanner,
  SectionHeader,
  TransactionRow,
  WalletVisualCard,
} from '../../src/components/AppUI';
import { AiPremiumCard } from '../../src/components/AiPremiumCard';
import { SIDEBAR_WIDTH, useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Chào buổi sáng';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export default function OverviewDashboardScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const insets = useSafeAreaInsets();
  const { width, isDesktop, horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const isWideDashboard = isDesktop && width >= SIDEBAR_WIDTH + 1080;

  const {
    user,
    wallets,
    netWorthSummary,
    transactions,
    budgets,
    savingsGoals,
    overviewReport,
    unreadNotificationCount,
    isOffline,
    refreshAllData,
    t,
  } = useAppStore();

  const [refreshing, setRefreshing] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);

  const monthIncome = Number(overviewReport?.summary?.total_income ?? 0);
  const monthExpense = Number(overviewReport?.summary?.total_expense ?? 0);
  const monthlyNet = monthIncome - monthExpense;
  const savingsRate = monthIncome > 0 ? Math.max(0, Math.round((monthlyNet / monthIncome) * 100)) : 0;
  const primaryCur = user?.primary_currency;

  const recentTransactions = useMemo(() => transactions.slice(0, 6), [transactions]);
  const primaryBudget = budgets[0];
  const primaryGoal = savingsGoals[0];

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshAllData();
    setRefreshing(false);
  };

  const quickTools = [
    { label: 'Ngân sách', icon: 'bullseye-arrow', color: '#D97706', bg: colors.warningSurface, route: '/budget' },
    { label: 'Tiết kiệm', icon: 'piggy-bank-outline', color: '#059669', bg: colors.incomeSurface, route: '/savings' },
    { label: 'Danh mục', icon: 'shape-outline', color: '#4F46E5', bg: colors.transferSurface, route: '/category' },
    { label: 'Định kỳ', icon: 'calendar-refresh', color: '#0F4C81', bg: colors.primarySoft, route: '/settings/recurring' },
    { label: 'Báo cáo PDF', icon: 'file-pdf-box', color: '#E11D48', bg: colors.expenseSurface, route: '/report/monthly' },
    { label: 'Tỷ giá', icon: 'currency-usd', color: '#0D9488', bg: colors.incomeSurface, route: '/settings/exchange-rates' },
  ] as const;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background, overflow: 'hidden' }]}>
      {/* 2026 Ambient Aurora Mesh Orbs */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientOrb1,
          { backgroundColor: theme.dark ? 'rgba(99,102,241,0.16)' : 'rgba(14,165,233,0.10)' },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.ambientOrb2,
          { backgroundColor: theme.dark ? 'rgba(20,184,166,0.13)' : 'rgba(99,102,241,0.08)' },
        ]}
      />
      <OfflineSyncBanner />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 18 : 10) + 8,
            paddingHorizontal: horizontalPadding,
            maxWidth: isDesktop
              ? 1440 + horizontalPadding * 2
              : contentMaxWidth + horizontalPadding * 2,
            paddingBottom: isDesktop ? 40 : 96,
          },
        ]}
      >
        {/* Top Greeting Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greetingText, { color: colors.subtext }]}>{getGreeting()},</Text>
            <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
              {user?.full_name || 'SmartExpense User'}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push('/settings/sync-status')}
              style={[styles.statusChip, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={[styles.statusDot, { backgroundColor: isOffline ? colors.warning : colors.income }]} />
              <Text style={[styles.statusChipText, { color: colors.text }]}>
                {isOffline ? 'Ngoại tuyến' : 'Đã đồng bộ'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/notifications')}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <MaterialCommunityIcons name="bell-outline" size={20} color={colors.text} />
              {unreadNotificationCount > 0 ? (
                <Badge style={styles.notifBadge} size={16}>
                  {unreadNotificationCount}
                </Badge>
              ) : null}
            </TouchableOpacity>
          </View>
        </View>

        {/* 2026 Asymmetric Bento Top Grid: Hero Vault + AI Copilot Side-by-Side on Desktop */}
        <View style={isWideDashboard ? styles.bentoTopRow : undefined}>
          <View style={isWideDashboard ? { flex: 1.1, minWidth: 0 } : undefined}>
            {/* Hero Net Worth Vault Card */}
            <LinearGradient
              colors={
                theme.dark
                  ? ['#0B1936', '#1E1B4B', '#0F766E']
                  : ['#0F4C81', '#312E81', '#0D9488']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.heroCard,
                { borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
                isWideDashboard && {
                  flex: 1,
                  marginBottom: 0,
                  minHeight: 296,
                  justifyContent: 'space-between',
                },
              ]}
            >
          <View style={styles.heroGlow1} />
          <View style={styles.heroGlow2} />

          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.heroLabel}>{t('totalNetWorth')}</Text>
                <TouchableOpacity onPress={() => setHideBalance(!hideBalance)} hitSlop={8}>
                  <MaterialCommunityIcons
                    name={hideBalance ? 'eye-off-outline' : 'eye-outline'}
                    size={16}
                    color="rgba(226,232,240,0.85)"
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.heroAmount}>
                {hideBalance
                  ? '••••••••••'
                  : formatCurrency(netWorthSummary.total_net_worth, primaryCur)}
              </Text>
            </View>

            <View style={styles.heroPill}>
              <MaterialCommunityIcons name="trending-up" size={14} color="#34D399" />
              <Text style={styles.heroPillText}>Tiết kiệm {savingsRate}%</Text>
            </View>
          </View>

          {/* Monthly Cashflow Strip inside Hero */}
          <View style={styles.heroCashflowRow}>
            <View style={styles.heroMetricBox}>
              <View style={styles.heroMetricHead}>
                <View style={[styles.miniCircle, { backgroundColor: 'rgba(52,211,153,0.22)' }]}>
                  <MaterialCommunityIcons name="arrow-bottom-left" size={14} color="#34D399" />
                </View>
                <Text style={styles.heroMetricLabel}>Thu nhập tháng</Text>
              </View>
              <Text style={styles.heroMetricVal}>
                {hideBalance ? '••••••' : `+${formatCurrency(monthIncome, primaryCur)}`}
              </Text>
            </View>

            <View style={styles.heroMetricDivider} />

            <View style={styles.heroMetricBox}>
              <View style={styles.heroMetricHead}>
                <View style={[styles.miniCircle, { backgroundColor: 'rgba(251,113,133,0.22)' }]}>
                  <MaterialCommunityIcons name="arrow-top-right" size={14} color="#FDA4AF" />
                </View>
                <Text style={styles.heroMetricLabel}>Chi tiêu tháng</Text>
              </View>
              <Text style={styles.heroMetricVal}>
                {hideBalance ? '••••••' : `-${formatCurrency(monthExpense, primaryCur)}`}
              </Text>
            </View>
          </View>

          {/* Primary Actions Bar inside Hero */}
          <View style={styles.heroActionRow}>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/transaction/add-expense')}
              style={[styles.heroActionBtn, { backgroundColor: '#FFFFFF' }]}
            >
              <MaterialCommunityIcons name="minus-circle-outline" size={17} color="#E11D48" />
              <Text style={[styles.heroActionText, { color: '#0F172A' }]}>Thêm chi</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/transaction/add-income')}
              style={[styles.heroActionBtn, { backgroundColor: 'rgba(255,255,255,0.16)' }]}
            >
              <MaterialCommunityIcons name="plus-circle-outline" size={17} color="#34D399" />
              <Text style={[styles.heroActionText, { color: '#FFFFFF' }]}>Thêm thu</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => router.push('/wallet/transfer')}
              style={[styles.heroActionBtn, { backgroundColor: 'rgba(255,255,255,0.16)' }]}
            >
              <MaterialCommunityIcons name="swap-horizontal" size={17} color="#93C5FD" />
              <Text style={[styles.heroActionText, { color: '#FFFFFF' }]}>Chuyển ví</Text>
            </TouchableOpacity>
          </View>
            </LinearGradient>
          </View>

          {/* 2026 SmartExpense AI Copilot (100% Real MySQL Insights & Q&A) */}
          <View style={isWideDashboard ? { flex: 0.95, minWidth: 0 } : undefined}>
            <AiPremiumCard />
          </View>
        </View>

        {/* Horizontal Wallets Strip */}
        <SectionHeader
          title={`${t('wallets')} (${wallets.length})`}
          actionLabel="Quản lý ví"
          onAction={() => router.push('/(tabs)/wallets')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.walletsStrip}
        >
          {wallets.map((w) => (
            <WalletVisualCard
              key={w.uuid || w.id}
              wallet={w}
              compact
              hideBalance={hideBalance}
              onPress={() => router.push(`/wallet/${w.id}`)}
            />
          ))}
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={() => router.push('/wallet/add')}
            style={[
              styles.addWalletTile,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.addWalletIcon, { backgroundColor: colors.primarySoft }]}>
              <MaterialCommunityIcons name="plus" size={22} color={colors.primary} />
            </View>
            <Text style={[styles.addWalletLabel, { color: colors.text }]}>Thêm ví mới</Text>
            <Text style={[styles.addWalletSub, { color: colors.subtext }]}>VND, USD, EUR...</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Main 2-Column Content Grid on Desktop / Stacked on Mobile */}
        <View style={[styles.mainGrid, isWideDashboard && styles.mainGridDesktop]}>
          {/* Left Column: Quick Utilities + Recent Transactions */}
          <View style={isWideDashboard ? { flex: 1.2, minWidth: 0 } : undefined}>
            <SectionHeader title="Tiện ích tài chính" />
            <View style={styles.toolsGrid}>
              {quickTools.map((tool) => (
                <TouchableOpacity
                  key={tool.label}
                  activeOpacity={0.78}
                  onPress={() => router.push(tool.route as any)}
                  style={[
                    styles.toolCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    PremiumTokens.shadow.card,
                  ]}
                >
                  <View style={[styles.toolIconBox, { backgroundColor: tool.bg }]}>
                    <MaterialCommunityIcons name={tool.icon as any} size={21} color={tool.color} />
                  </View>
                  <Text style={[styles.toolLabel, { color: colors.text }]} numberOfLines={1}>
                    {tool.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <SectionHeader
              title="Giao dịch gần đây"
              actionLabel="Xem tất cả"
              onAction={() => router.push('/(tabs)/transactions')}
            />
            {recentTransactions.length === 0 ? (
              <EmptyState
                icon="swap-vertical"
                title="Chưa có giao dịch nào"
                message="Bắt đầu ghi chép khoản thu hoặc chi đầu tiên của bạn."
                actionLabel="Thêm khoản chi"
                onAction={() => router.push('/transaction/add-expense')}
              />
            ) : (
              <FintechCard padded={false}>
                {recentTransactions.map((tx, idx) => (
                  <TransactionRow
                    key={tx.uuid || tx.id}
                    tx={tx}
                    hideAmount={hideBalance}
                    isLast={idx === recentTransactions.length - 1}
                    onPress={() => tx.id && router.push(`/transaction/${tx.id}`)}
                  />
                ))}
              </FintechCard>
            )}
          </View>

          {/* Right Column: Monthly Budget + Savings Goal + Smart Insight */}
          <View style={isWideDashboard ? { flex: 0.9, minWidth: 0 } : undefined}>
            {/* Budget Progress Card */}
            <SectionHeader
              title="Ngân sách tháng này"
              actionLabel="Chi tiết"
              onAction={() => router.push('/budget')}
            />
            {primaryBudget ? (
              <FintechCard onPress={() => router.push(`/budget/${primaryBudget.id}`)}>
                <View style={styles.cardTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                      {primaryBudget.name}
                    </Text>
                    <Text style={[styles.cardSub, { color: colors.subtext }]}>
                      Tháng {primaryBudget.month}/{primaryBudget.year}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.pillBadge,
                      {
                        backgroundColor: primaryBudget.is_exceeded
                          ? colors.expenseSurface
                          : primaryBudget.is_warning
                          ? colors.warningSurface
                          : colors.incomeSurface,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillBadgeText,
                        {
                          color: primaryBudget.is_exceeded
                            ? colors.expense
                            : primaryBudget.is_warning
                            ? colors.warning
                            : colors.income,
                        },
                      ]}
                    >
                      {primaryBudget.usage_percent}%
                    </Text>
                  </View>
                </View>

                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceVariant }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(primaryBudget.usage_percent, 100)}%`,
                        backgroundColor: primaryBudget.is_exceeded
                          ? colors.expense
                          : primaryBudget.is_warning
                          ? colors.warning
                          : colors.income,
                      },
                    ]}
                  />
                </View>

                <View style={styles.cardBottomRow}>
                  <Text style={[styles.cardMeta, { color: colors.subtext }]}>
                    Đã chi: <Text style={{ color: colors.text, fontWeight: '700' }}>{formatCurrency(primaryBudget.spent_amount, primaryBudget.currency)}</Text>
                  </Text>
                  <Text style={[styles.cardMeta, { color: colors.subtext }]}>
                    Hạn mức: <Text style={{ color: colors.text, fontWeight: '700' }}>{formatCurrency(primaryBudget.total_limit, primaryBudget.currency)}</Text>
                  </Text>
                </View>
              </FintechCard>
            ) : (
              <FintechCard onPress={() => router.push('/budget/create')}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={[styles.toolIconBox, { backgroundColor: colors.warningSurface }]}>
                    <MaterialCommunityIcons name="bullseye-arrow" size={22} color={colors.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>Chưa lập ngân sách</Text>
                    <Text style={[styles.cardSub, { color: colors.subtext }]}>
                      Thiết lập hạn mức để nhận cảnh báo tự động khi chi quá tay.
                    </Text>
                  </View>
                </View>
              </FintechCard>
            )}

            {/* Savings Goal Progress Card */}
            <SectionHeader
              title="Mục tiêu tiết kiệm"
              actionLabel="Xem tất cả"
              onAction={() => router.push('/savings')}
            />
            {primaryGoal ? (
              <FintechCard onPress={() => router.push(`/savings/${primaryGoal.id}`)}>
                <View style={styles.cardTopRow}>
                  <View style={[styles.toolIconBox, { backgroundColor: colors.incomeSurface, marginRight: 10 }]}>
                    <MaterialCommunityIcons name="piggy-bank-outline" size={20} color={colors.income} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                      {primaryGoal.name}
                    </Text>
                    <Text style={[styles.cardSub, { color: colors.subtext }]}>
                      Hạn chót: {primaryGoal.deadline_date}
                    </Text>
                  </View>
                  <Text style={{ fontWeight: '800', fontSize: 15, color: colors.income }}>
                    {primaryGoal.progress_percent}%
                  </Text>
                </View>

                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceVariant }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(primaryGoal.progress_percent, 100)}%`,
                        backgroundColor: colors.income,
                      },
                    ]}
                  />
                </View>

                <View style={styles.cardBottomRow}>
                  <Text style={[styles.cardMeta, { color: colors.subtext }]}>
                    Đã tích lũy: <Text style={{ color: colors.text, fontWeight: '700' }}>{formatCurrency(primaryGoal.current_amount, primaryGoal.currency)}</Text>
                  </Text>
                  <Text style={[styles.cardMeta, { color: colors.subtext }]}>
                    Đích: <Text style={{ color: colors.text, fontWeight: '700' }}>{formatCurrency(primaryGoal.target_amount, primaryGoal.currency)}</Text>
                  </Text>
                </View>
              </FintechCard>
            ) : (
              <FintechCard onPress={() => router.push('/savings/create')}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Tạo mục tiêu tiết kiệm mới</Text>
                <Text style={[styles.cardSub, { color: colors.subtext, marginTop: 4 }]}>
                  Lập kế hoạch mua laptop, quỹ dự phòng hoặc du lịch.
                </Text>
              </FintechCard>
            )}

            {/* Smart Cashflow Summary Card */}
            <FintechCard
              style={{ marginTop: 16, backgroundColor: colors.primarySoft, borderColor: `${colors.primary}28` }}
              onPress={() => router.push('/(tabs)/statistics')}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={[styles.toolIconBox, { backgroundColor: colors.primary }]}>
                  <MaterialCommunityIcons name="star-four-points" size={20} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primary, letterSpacing: 0.6 }}>
                    PHÂN TÍCH DÒNG TIỀN
                  </Text>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 2 }}>
                    {monthlyNet >= 0 ? 'Dòng tiền tháng này đang dương' : 'Chi tiêu đang vượt thu nhập'}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.subtext, marginTop: 2 }}>
                    Chênh lệch hiện tại: {monthlyNet >= 0 ? '+' : '-'}{formatCurrency(Math.abs(monthlyNet), primaryCur)}
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primary} />
              </View>
            </FintechCard>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  ambientOrb1: {
    position: 'absolute',
    width: 460,
    height: 460,
    borderRadius: 230,
    top: -160,
    right: -120,
  },
  ambientOrb2: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    bottom: -140,
    left: -100,
  },
  bentoTopRow: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'stretch',
    marginBottom: 12,
  },
  scrollContent: { width: '100%', alignSelf: 'center' },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    gap: 12,
  },
  greetingText: { fontSize: 13, fontWeight: '600' },
  userName: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusChipText: { fontSize: 12, fontWeight: '700' },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#E11D48' },
  heroCard: {
    borderRadius: 24,
    padding: 22,
    overflow: 'hidden',
    ...PremiumTokens.shadow.floating,
  },
  heroGlow1: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    top: -65,
    right: -45,
  },
  heroGlow2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    bottom: -45,
    left: -30,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  heroLabel: { color: 'rgba(226,232,240,0.82)', fontSize: 13, fontWeight: '600' },
  heroAmount: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  heroCashflowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
    borderRadius: 16,
    padding: 13,
    marginTop: 18,
  },
  heroMetricBox: { flex: 1 },
  heroMetricHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  miniCircle: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  heroMetricLabel: { color: 'rgba(226,232,240,0.78)', fontSize: 12 },
  heroMetricVal: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 5,
    fontVariant: ['tabular-nums'],
  },
  heroMetricDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.16)', marginHorizontal: 14 },
  heroActionRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  heroActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 12,
  },
  heroActionText: { fontSize: 13, fontWeight: '700' },
  walletsStrip: { gap: 12, paddingVertical: 2 },
  addWalletTile: {
    width: 146,
    minHeight: 118,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 6,
  },
  addWalletIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  addWalletLabel: { fontSize: 13, fontWeight: '700' },
  addWalletSub: { fontSize: 11 },
  mainGrid: { gap: 8 },
  mainGridDesktop: { flexDirection: 'row', alignItems: 'flex-start', gap: 24, marginTop: 4 },
  toolsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  toolCard: {
    width: '31%',
    minWidth: 96,
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 8,
  },
  toolIconBox: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  toolLabel: { fontSize: 12.5, fontWeight: '700' },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  pillBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  pillBadgeText: { fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  progressTrack: { height: 9, borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  cardBottomRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, gap: 8, flexWrap: 'wrap' },
  cardMeta: { fontSize: 12, fontVariant: ['tabular-nums'] },
});
