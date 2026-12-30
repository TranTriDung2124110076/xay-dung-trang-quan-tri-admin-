import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { EmptyState, FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';

export default function BudgetListScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { budgets, fetchBudgets, user, t } = useAppStore();

  useEffect(() => {
    fetchBudgets();
  }, []);

  const totalLimit = budgets.reduce((sum, b) => sum + Number(b.total_limit || 0), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + Number(b.spent_amount || 0), 0);
  const overallPct = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('budgets')}
        subtitle="Kiểm soát hạn mức chi tiêu & cảnh báo thông minh"
        rightAction={
          <TouchableOpacity
            onPress={() => router.push('/budget/create')}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <MaterialCommunityIcons name="plus" size={17} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Tạo mới</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        {budgets.length > 0 ? (
          <LinearGradient colors={colors.heroGradient} style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroLabel}>Tổng ngân sách đang theo dõi</Text>
                <Text style={styles.heroValue}>
                  {formatCurrency(totalSpent, user?.primary_currency)}{' '}
                  <Text style={styles.heroSubVal}>
                    / {formatCurrency(totalLimit, user?.primary_currency)}
                  </Text>
                </Text>
              </View>
              <View style={styles.pctBadge}>
                <Text style={styles.pctBadgeText}>{overallPct}%</Text>
              </View>
            </View>
            <View style={styles.heroTrack}>
              <View
                style={[
                  styles.heroFill,
                  {
                    width: `${Math.min(overallPct, 100)}%`,
                    backgroundColor: overallPct >= 100 ? '#FB7185' : overallPct >= 80 ? '#FBBF24' : '#34D399',
                  },
                ]}
              />
            </View>
          </LinearGradient>
        ) : null}

        {budgets.length === 0 ? (
          <EmptyState
            icon="bullseye-arrow"
            title="Chưa có ngân sách chi tiêu"
            message="Tạo ngân sách theo tháng và theo từng danh mục để nhận cảnh báo khi sắp vượt hạn mức."
            actionLabel={t('createBudget')}
            onAction={() => router.push('/budget/create')}
          />
        ) : (
          <View style={{ gap: 12 }}>
            {budgets.map((b) => {
              const barColor = b.is_exceeded ? colors.expense : b.is_warning ? colors.warning : colors.income;
              const badgeBg = b.is_exceeded ? colors.expenseSurface : b.is_warning ? colors.warningSurface : colors.incomeSurface;
              const statusText = b.is_exceeded ? 'Vượt ngân sách' : b.is_warning ? 'Gần chạm trần' : 'Trong hạn mức';

              return (
                <FintechCard key={b.uuid || b.id} onPress={() => router.push(`/budget/${b.id}`)}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1, marginRight: 10 }}>
                      <Text style={[styles.cardTitle, { color: colors.text }]}>{b.name}</Text>
                      <Text style={[styles.cardSub, { color: colors.subtext }]}>
                        Tháng {b.month}/{b.year} • Ngưỡng cảnh báo {Number(b.warning_threshold)}%
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                      <Text style={[styles.statusBadgeText, { color: barColor }]}>
                        {statusText} ({b.usage_percent}%)
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.track, { backgroundColor: colors.surfaceVariant }]}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${Math.min(b.usage_percent, 100)}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>

                  <View style={styles.rowBetween}>
                    <Text style={[styles.meta, { color: colors.subtext }]}>
                      Đã chi: <Text style={{ color: colors.text, fontWeight: '700' }}>{formatCurrency(b.spent_amount, b.currency)}</Text>
                    </Text>
                    <Text style={[styles.meta, { color: colors.subtext }]}>
                      Còn lại:{' '}
                      <Text style={{ color: barColor, fontWeight: '700' }}>
                        {formatCurrency(b.remaining_amount, b.currency)}
                      </Text>
                    </Text>
                  </View>
                </FintechCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingBottom: 40 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 11 },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  heroCard: { borderRadius: 20, padding: 20, marginBottom: 16, ...PremiumTokens.shadow.floating },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  heroLabel: { color: 'rgba(226,232,240,0.8)', fontSize: 12.5, fontWeight: '600' },
  heroValue: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 6, fontVariant: ['tabular-nums'] },
  heroSubVal: { color: 'rgba(226,232,240,0.72)', fontSize: 14, fontWeight: '600' },
  pctBadge: { backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 },
  pctBadgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  heroTrack: { height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.18)', marginTop: 14, overflow: 'hidden' },
  heroFill: { height: '100%', borderRadius: 5 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15.5, fontWeight: '800' },
  cardSub: { fontSize: 12, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusBadgeText: { fontSize: 11.5, fontWeight: '700' },
  track: { height: 10, borderRadius: 5, marginVertical: 12, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  meta: { fontSize: 12.5, fontVariant: ['tabular-nums'] },
});
