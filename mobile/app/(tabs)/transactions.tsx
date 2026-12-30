import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput as RNTextInput, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Text, useTheme } from 'react-native-paper';
import { apiClient } from '../../src/api/client';
import {
  EmptyState,
  FintechCard,
  ScreenHeader,
  SegmentedControl,
  TransactionRow,
} from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';
import { Transaction } from '../../src/types';
import { formatCurrency } from '../../src/utils/format';

function formatGroupDateLabel(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Hôm nay';
  if (d.toDateString() === yesterday.toDateString()) return 'Hôm qua';

  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `Ngày ${dd}/${mm}/${d.getFullYear()}`;
}

export default function TransactionsListScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { isDesktop, horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { transactions: storeTransactions, wallets, user, lastSyncAt, t } = useAppStore();

  const [items, setItems] = useState<Transaction[]>(storeTransactions);
  const [summary, setSummary] = useState({
    total_income: '0',
    total_expense: '0',
    net_amount: '0',
  });
  const [loadingList, setLoadingList] = useState(false);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedWalletId, setSelectedWalletId] = useState<number | null>(null);
  const [allMonths, setAllMonths] = useState<boolean>(false);
  const [selectedMonth, setSelectedMonth] = useState<number>(() => {
    const latest = storeTransactions[0]?.transaction_date;
    if (latest) {
      const d = new Date(latest);
      if (!Number.isNaN(d.getTime())) return d.getMonth() + 1;
    }
    return new Date().getMonth() + 1;
  });
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const latest = storeTransactions[0]?.transaction_date;
    if (latest) {
      const d = new Date(latest);
      if (!Number.isNaN(d.getTime())) return d.getFullYear();
    }
    return new Date().getFullYear();
  });

  const loadFilteredTransactions = useCallback(async () => {
    setLoadingList(true);
    try {
      const params: Record<string, any> = { per_page: 100 };
      if (!allMonths) {
        params.year = selectedYear;
        params.month = selectedMonth;
      }
      if (filterType !== 'all') params.type = filterType;
      if (selectedWalletId) params.wallet_id = selectedWalletId;
      if (search.trim()) params.search = search.trim();

      const res = await apiClient.get('/transactions', { params });
      setItems(res.data?.data?.items || []);
      if (res.data?.data?.summary) {
        setSummary(res.data.data.summary);
      }
    } catch {
      // Fallback lọc cục bộ nếu đang ngoại tuyến
      const local = storeTransactions.filter((tx) => {
        if (!allMonths) {
          const d = new Date(tx.transaction_date);
          if (d.getMonth() + 1 !== selectedMonth || d.getFullYear() !== selectedYear) return false;
        }
        if (filterType !== 'all' && tx.type !== filterType) return false;
        if (selectedWalletId && tx.wallet_id !== selectedWalletId) return false;
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const hay = `${tx.title || ''} ${tx.note || ''} ${tx.category?.name || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      setItems(local);
      const inc = local
        .filter((x) => x.type === 'income')
        .reduce((s, x) => s + Number(x.converted_amount || x.amount || 0), 0);
      const exp = local
        .filter((x) => x.type === 'expense')
        .reduce((s, x) => s + Number(x.converted_amount || x.amount || 0), 0);
      setSummary({
        total_income: String(inc),
        total_expense: String(exp),
        net_amount: String(inc - exp),
      });
    } finally {
      setLoadingList(false);
    }
  }, [allMonths, selectedYear, selectedMonth, filterType, selectedWalletId, search, storeTransactions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFilteredTransactions();
    }, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [loadFilteredTransactions, lastSyncAt]);

  const changeMonth = (delta: number) => {
    setAllMonths(false);
    let m = selectedMonth + delta;
    let y = selectedYear;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  // Nhóm giao dịch theo ngày giống ứng dụng ngân hàng / Money Lover
  const groupedTransactions = useMemo(() => {
    const groups: Array<{ key: string; label: string; net: number; items: Transaction[] }> = [];
    const map = new Map<string, { key: string; label: string; net: number; items: Transaction[] }>();

    for (const tx of items) {
      const dateKey = (tx.transaction_date || '').slice(0, 10) || 'unknown';
      if (!map.has(dateKey)) {
        const g = { key: dateKey, label: formatGroupDateLabel(tx.transaction_date), net: 0, items: [] };
        map.set(dateKey, g);
        groups.push(g);
      }
      const group = map.get(dateKey)!;
      group.items.push(tx);
      const val = Number(tx.converted_amount || tx.amount || 0);
      group.net += tx.type === 'income' ? val : -val;
    }
    return groups;
  }, [items]);

  const primaryCur = user?.primary_currency;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('transactions')}
        subtitle={`${allMonths ? 'Tất cả thời gian' : `Tháng ${selectedMonth}/${selectedYear}`} • ${items.length} giao dịch`}
        showBack={false}
        rightAction={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              onPress={() => router.push('/transaction/add-income')}
              style={[styles.headerActionPill, { backgroundColor: colors.incomeSurface }]}
            >
              <MaterialCommunityIcons name="plus" size={16} color={colors.income} />
              <Text style={[styles.headerActionText, { color: colors.income }]}>Thu</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/transaction/add-expense')}
              style={[styles.headerActionPill, { backgroundColor: colors.expense }]}
            >
              <MaterialCommunityIcons name="minus" size={16} color="#FFFFFF" />
              <Text style={[styles.headerActionText, { color: '#FFFFFF' }]}>Chi</Text>
            </TouchableOpacity>
          </View>
        }
      />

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
        {/* Month Switcher + Summary Strip */}
        <FintechCard style={{ marginBottom: 14 }}>
          <View style={styles.monthBar}>
            <TouchableOpacity
              onPress={() => changeMonth(-1)}
              style={[styles.monthNavBtn, { backgroundColor: colors.surfaceVariant }]}
            >
              <MaterialCommunityIcons name="chevron-left" size={20} color={colors.text} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center', flexDirection: 'row', gap: 10 }}>
              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {allMonths ? 'Tất cả thời gian' : `Tháng ${selectedMonth} / ${selectedYear}`}
              </Text>
              <TouchableOpacity
                onPress={() => setAllMonths((prev) => !prev)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 999,
                  backgroundColor: allMonths ? colors.primary : colors.surfaceVariant,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: allMonths ? '#FFFFFF' : colors.subtext,
                  }}
                >
                  {allMonths ? 'Xem theo tháng' : 'Tất cả'}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => changeMonth(1)}
              style={[styles.monthNavBtn, { backgroundColor: colors.surfaceVariant }]}
            >
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={[styles.summaryStrip, { borderTopColor: colors.border }]}>
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Thu nhập</Text>
              <Text style={[styles.summaryValue, { color: colors.income }]} numberOfLines={1}>
                +{formatCurrency(summary.total_income, primaryCur)}
              </Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Chi tiêu</Text>
              <Text style={[styles.summaryValue, { color: colors.expense }]} numberOfLines={1}>
                -{formatCurrency(summary.total_expense, primaryCur)}
              </Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Còn lại</Text>
              <Text style={[styles.summaryValue, { color: colors.text }]} numberOfLines={1}>
                {formatCurrency(summary.net_amount, primaryCur)}
              </Text>
            </View>
          </View>
        </FintechCard>

        {/* Search & Filter Controls */}
        <View style={{ gap: 10, marginBottom: 16 }}>
          <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MaterialCommunityIcons name="magnify" size={20} color={colors.muted} />
            <RNTextInput
              placeholder="Tìm tiêu đề, ghi chú giao dịch..."
              placeholderTextColor={colors.muted}
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={() => void loadFilteredTransactions()}
              style={[styles.searchInput, { color: colors.text }]}
            />
            {search ? (
              <TouchableOpacity onPress={() => setSearch('')}>
                <MaterialCommunityIcons name="close-circle" size={18} color={colors.muted} />
              </TouchableOpacity>
            ) : null}
          </View>

          <SegmentedControl
            value={filterType}
            onChange={(val) => setFilterType(val)}
            options={[
              { value: 'all', label: 'Tất cả' },
              { value: 'income', label: 'Thu nhập', icon: 'arrow-bottom-left' },
              { value: 'expense', label: 'Chi tiêu', icon: 'arrow-top-right' },
            ]}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.walletFilterRow}>
            <TouchableOpacity
              onPress={() => setSelectedWalletId(null)}
              style={[
                styles.walletPill,
                {
                  backgroundColor: selectedWalletId === null ? colors.primary : colors.surface,
                  borderColor: selectedWalletId === null ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.walletPillText,
                  { color: selectedWalletId === null ? '#FFFFFF' : colors.subtext },
                ]}
              >
                Tất cả ví
              </Text>
            </TouchableOpacity>

            {wallets.map((w) => {
              const active = selectedWalletId === w.id;
              return (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => setSelectedWalletId(active ? null : w.id)}
                  style={[
                    styles.walletPill,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.walletColorDot, { backgroundColor: active ? '#FFFFFF' : w.color || colors.primary }]} />
                  <Text style={[styles.walletPillText, { color: active ? '#FFFFFF' : colors.text }]}>
                    {w.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Grouped Transaction List */}
        {loadingList ? (
          <View style={{ paddingVertical: 28, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : groupedTransactions.length === 0 ? (
          <EmptyState
            icon="receipt-text-outline"
            title="Không có giao dịch phù hợp"
            message="Thử chọn tháng khác hoặc thêm giao dịch mới ngay."
            actionLabel={t('addExpense')}
            onAction={() => router.push('/transaction/add-expense')}
          />
        ) : (
          <View style={{ gap: 12 }}>
            {groupedTransactions.map((group) => (
              <FintechCard key={group.key} padded={false} style={{ overflow: 'hidden' }}>
                <View
                  style={[
                    styles.dateGroupHeader,
                    {
                      backgroundColor: colors.surfaceVariant,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.dateGroupLabel, { color: colors.subtext }]}>
                    {group.label}
                  </Text>
                  {group.items.length > 1 ? (
                    <Text
                      style={[
                        styles.dateGroupNet,
                        { color: group.net >= 0 ? colors.income : colors.expense },
                      ]}
                    >
                      Tổng ngày: {group.net >= 0 ? '+' : ''}
                      {formatCurrency(group.net, primaryCur)}
                    </Text>
                  ) : (
                    <Text style={[styles.dateGroupCount, { color: colors.muted }]}>
                      1 giao dịch
                    </Text>
                  )}
                </View>

                {group.items.map((tx, idx) => (
                  <TransactionRow
                    key={tx.uuid || tx.id}
                    tx={tx}
                    isLast={idx === group.items.length - 1}
                    onPress={() => tx.id && router.push(`/transaction/${tx.id}`)}
                  />
                ))}
              </FintechCard>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 4 },
  headerActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
  },
  headerActionText: { fontSize: 13, fontWeight: '700' },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  monthNavBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: { fontSize: 15, fontWeight: '800' },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
  },
  summaryCell: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, height: 28 },
  summaryLabel: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
  summaryValue: { fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
  walletFilterRow: { gap: 8, paddingVertical: 2 },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  walletColorDot: { width: 7, height: 7, borderRadius: 4 },
  walletPillText: { fontSize: 12, fontWeight: '700' },
  dateGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  dateGroupLabel: { fontSize: 12.5, fontWeight: '700' },
  dateGroupNet: { fontSize: 12.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  dateGroupCount: { fontSize: 12, fontWeight: '600' },
});
