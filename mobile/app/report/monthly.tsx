import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { EmptyState, FintechCard, LoadingView, ScreenHeader } from '../../src/components/AppUI';
import { CategoryPieChart } from '../../src/components/Charts';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { exportMonthlyReportToPdf } from '../../src/services/pdfService';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function MonthlyReportScreen() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { user, t } = useAppStore();
  const now = new Date();

  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadReport = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    const m = Number(month);
    const y = Number(year);
    if (!m || m < 1 || m > 12 || !y || y < 2000 || y > 2100) {
      setErrorMsg('Vui lòng nhập tháng (1-12) và năm hợp lệ.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.get('/reports/monthly-export', {
        params: { month: m, year: y },
      });
      setData(res.data.data);
    } catch (e: any) {
      setErrorMsg(extractApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const handleExportPdf = async () => {
    if (!data) return;
    setErrorMsg('');
    setSuccessMsg('');
    setExporting(true);
    try {
      await exportMonthlyReportToPdf(data);
      setSuccessMsg(`Đã tạo báo cáo PDF Tháng ${month}/${year} từ dữ liệu MySQL thực tế.`);
    } catch (e: any) {
      setErrorMsg(extractApiError(e));
    } finally {
      setExporting(false);
    }
  };

  const summary = data?.report?.summary || {};
  const pieExpense = data?.report?.charts?.pie_expense_by_category || [];
  const reportTxs = data?.transactions || [];
  const primaryCur = user?.primary_currency;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('monthlyReport')}
        subtitle="Tổng hợp dữ liệu trực tiếp từ MySQL & xuất báo cáo PDF"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        <FintechCard style={{ gap: 12 }}>
          <View style={styles.filterRow}>
            <TextInput
              mode="outlined"
              label="Tháng (1-12)"
              value={month}
              onChangeText={setMonth}
              keyboardType="numeric"
              style={{ flex: 1 }}
            />
            <TextInput
              mode="outlined"
              label="Năm"
              value={year}
              onChangeText={setYear}
              keyboardType="numeric"
              style={{ flex: 1 }}
            />
            <Button
              mode="contained"
              buttonColor={colors.primary}
              textColor="#FFFFFF"
              onPress={loadReport}
              style={{ justifyContent: 'center', borderRadius: 10 }}
            >
              Xem
            </Button>
          </View>

          {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}
          {successMsg ? (
            <Text style={{ color: colors.income, fontWeight: '600', fontSize: 13 }}>
              {successMsg}
            </Text>
          ) : null}

          <Button
            mode="contained"
            buttonColor="#0D9488"
            textColor="#FFFFFF"
            icon="file-pdf-box"
            onPress={handleExportPdf}
            loading={exporting}
            disabled={!data || exporting}
            style={{ borderRadius: 12 }}
          >
            {t('exportPdf')} (Tháng {month}/{year})
          </Button>
        </FintechCard>

        {loading ? (
          <LoadingView />
        ) : (
          <>
            <FintechCard style={{ gap: 14 }}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Tổng kết tài chính Tháng {month}/{year}
              </Text>

              <View style={styles.kpiGrid}>
                <View style={[styles.kpiBox, { backgroundColor: colors.incomeSurface }]}>
                  <Text style={[styles.kpiLbl, { color: colors.subtext }]}>{t('totalIncome')}</Text>
                  <Text style={[styles.kpiVal, { color: colors.income }]}>
                    +{formatCurrency(summary.total_income, primaryCur)}
                  </Text>
                </View>
                <View style={[styles.kpiBox, { backgroundColor: colors.expenseSurface }]}>
                  <Text style={[styles.kpiLbl, { color: colors.subtext }]}>{t('totalExpense')}</Text>
                  <Text style={[styles.kpiVal, { color: colors.expense }]}>
                    -{formatCurrency(summary.total_expense, primaryCur)}
                  </Text>
                </View>
                <View style={[styles.kpiBox, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[styles.kpiLbl, { color: colors.subtext }]}>{t('netCashflow')}</Text>
                  <Text style={[styles.kpiVal, { color: colors.primary }]}>
                    {formatCurrency(summary.net_cashflow, primaryCur)}
                  </Text>
                </View>
              </View>

              <Divider />
              <CategoryPieChart
                data={pieExpense}
                currencySymbol={summary.primary_currency_symbol}
              />
            </FintechCard>

            <FintechCard style={{ gap: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Chi tiết giao dịch trong tháng ({reportTxs.length})
                </Text>
                <MaterialCommunityIcons name="format-list-bulleted" size={20} color={colors.subtext} />
              </View>

              {reportTxs.length === 0 ? (
                <EmptyState
                  icon="file-document-outline"
                  title="Không có giao dịch trong tháng này"
                  message="Hãy chọn tháng khác hoặc thêm giao dịch mới để xuất báo cáo."
                />
              ) : (
                reportTxs.map((tx: any, index: number) => (
                  <View
                    key={tx.uuid || tx.id || index}
                    style={[
                      styles.txRow,
                      { borderTopColor: colors.border, borderTopWidth: index === 0 ? 0 : 1 },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontWeight: '600', fontSize: 14 }}>
                        {tx.title || tx.category?.name || 'Giao dịch'}
                      </Text>
                      <Text style={{ color: colors.subtext, fontSize: 12, marginTop: 2 }}>
                        {formatDate(tx.transaction_date, true)} • {tx.wallet?.name || 'Ví'}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontWeight: '700',
                        fontSize: 14,
                        color: tx.type === 'income' ? colors.income : colors.expense,
                      }}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, tx.currency)}
                    </Text>
                  </View>
                ))
              )}
            </FintechCard>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 14 },
  filterRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiBox: { flex: 1, minWidth: 150, borderRadius: 12, padding: 12 },
  kpiLbl: { fontSize: 12, fontWeight: '600' },
  kpiVal: { fontSize: 17, fontWeight: '800', marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, gap: 10 },
});
