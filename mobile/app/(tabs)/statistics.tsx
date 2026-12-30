import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { FintechCard, ScreenHeader, SegmentedControl } from '../../src/components/AppUI';
import { CashflowLineChart, CategoryPieChart, IncomeExpenseBarChart } from '../../src/components/Charts';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';

export default function StatisticsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { isDesktop, horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { overviewReport, fetchOverviewReport, user, t } = useAppStore();

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    fetchOverviewReport({ period });
  }, [period]);

  const summary = overviewReport?.summary || {};
  const totalInc = Number(summary.total_income || 0);
  const totalExp = Number(summary.total_expense || 0);
  const netFlow = totalInc - totalExp;
  const savingsPct = totalInc > 0 ? Math.round((netFlow / totalInc) * 100) : 0;

  const pieExpense = overviewReport?.charts?.pie_expense_by_category || [];
  const pieIncome = overviewReport?.charts?.pie_income_by_category || [];
  const timeSeries = overviewReport?.charts?.bar_and_line_series || [];
  const primaryCur = user?.primary_currency;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('statistics')}
        subtitle="Phân tích dòng tiền thực tế theo thời gian & danh mục"
        showBack={false}
        rightAction={
          <TouchableOpacity
            onPress={() => router.push('/report/monthly')}
            style={[styles.pdfBtn, { backgroundColor: colors.primarySoft }]}
          >
            <MaterialCommunityIcons name="file-pdf-box" size={18} color={colors.primary} />
            <Text style={[styles.pdfBtnText, { color: colors.primary }]}>Xuất PDF</Text>
          </TouchableOpacity>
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
        <SegmentedControl
          value={period}
          onChange={setPeriod}
          style={{ marginBottom: 16 }}
          options={[
            { value: 'daily', label: 'Ngày' },
            { value: 'weekly', label: 'Tuần' },
            { value: 'monthly', label: 'Tháng' },
            { value: 'yearly', label: 'Năm' },
          ]}
        />

        {/* KPI Summary Tiles */}
        <View style={styles.kpiRow}>
          <FintechCard style={styles.kpiCard}>
            <View style={[styles.kpiIcon, { backgroundColor: colors.incomeSurface }]}>
              <MaterialCommunityIcons name="arrow-bottom-left" size={18} color={colors.income} />
            </View>
            <Text style={[styles.kpiLabel, { color: colors.subtext }]}>{t('totalIncome')}</Text>
            <Text style={[styles.kpiVal, { color: colors.income }]} numberOfLines={1}>
              +{formatCurrency(totalInc, primaryCur)}
            </Text>
          </FintechCard>

          <FintechCard style={styles.kpiCard}>
            <View style={[styles.kpiIcon, { backgroundColor: colors.expenseSurface }]}>
              <MaterialCommunityIcons name="arrow-top-right" size={18} color={colors.expense} />
            </View>
            <Text style={[styles.kpiLabel, { color: colors.subtext }]}>{t('totalExpense')}</Text>
            <Text style={[styles.kpiVal, { color: colors.expense }]} numberOfLines={1}>
              -{formatCurrency(totalExp, primaryCur)}
            </Text>
          </FintechCard>

          <FintechCard style={styles.kpiCard}>
            <View style={[styles.kpiIcon, { backgroundColor: colors.primarySoft }]}>
              <MaterialCommunityIcons name="scale-balance" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.kpiLabel, { color: colors.subtext }]}>Dòng tiền ròng ({savingsPct}%)</Text>
            <Text
              style={[
                styles.kpiVal,
                { color: netFlow >= 0 ? colors.primary : colors.expense },
              ]}
              numberOfLines={1}
            >
              {netFlow >= 0 ? '+' : ''}
              {formatCurrency(netFlow, primaryCur)}
            </Text>
          </FintechCard>
        </View>

        {/* Charts Responsive Grid */}
        <View style={[styles.chartGrid, isDesktop && styles.chartGridDesktop]}>
          <FintechCard style={isDesktop ? { flex: 1 } : undefined}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: colors.text }]}>Cơ cấu Chi tiêu</Text>
              <Text style={[styles.chartSub, { color: colors.subtext }]}>Theo danh mục</Text>
            </View>
            <CategoryPieChart
              data={pieExpense}
              currencySymbol={summary.primary_currency_symbol}
              centerLabel="Tổng chi"
            />
          </FintechCard>

          <FintechCard style={isDesktop ? { flex: 1 } : undefined}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: colors.text }]}>Cơ cấu Thu nhập</Text>
              <Text style={[styles.chartSub, { color: colors.subtext }]}>Theo nguồn thu</Text>
            </View>
            <CategoryPieChart
              data={pieIncome}
              currencySymbol={summary.primary_currency_symbol}
              centerLabel="Tổng thu"
            />
          </FintechCard>
        </View>

        <View style={[styles.chartGrid, isDesktop && styles.chartGridDesktop, { marginTop: 14 }]}>
          <FintechCard style={isDesktop ? { flex: 1 } : undefined}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: colors.text }]}>So sánh Thu nhập & Chi tiêu</Text>
              <Text style={[styles.chartSub, { color: colors.subtext }]}>Biểu đồ cột</Text>
            </View>
            <IncomeExpenseBarChart series={timeSeries} />
          </FintechCard>

          <FintechCard style={isDesktop ? { flex: 1 } : undefined}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: colors.text }]}>Xu hướng biến động dòng tiền</Text>
              <Text style={[styles.chartSub, { color: colors.subtext }]}>Biểu đồ đường</Text>
            </View>
            <CashflowLineChart series={timeSeries} />
          </FintechCard>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 4 },
  pdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
  },
  pdfBtnText: { fontSize: 13, fontWeight: '700' },
  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 14 },
  kpiCard: { flex: 1, minWidth: 150, padding: 14 },
  kpiIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kpiLabel: { fontSize: 12, fontWeight: '600' },
  kpiVal: { fontSize: 16, fontWeight: '800', marginTop: 4, fontVariant: ['tabular-nums'] },
  chartGrid: { gap: 14 },
  chartGridDesktop: { flexDirection: 'row', alignItems: 'stretch' },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  chartTitle: { fontSize: 15, fontWeight: '800' },
  chartSub: { fontSize: 12 },
});
