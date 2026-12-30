import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Text, useTheme } from 'react-native-paper';
import { apiClient } from '../../src/api/client';
import {
  ConfirmDeleteDialog,
  FintechCard,
  LoadingView,
  ScreenHeader,
} from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { Budget } from '../../src/types';
import { formatCurrency } from '../../src/utils/format';

export default function BudgetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { fetchBudgets, t } = useAppStore();

  const [budget, setBudget] = useState<Budget | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    apiClient
      .get(`/budgets/${id}`)
      .then((res) => setBudget(res.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    await apiClient.delete(`/budgets/${id}`);
    setConfirmDelete(false);
    await fetchBudgets();
    router.back();
  };

  const mainBarColor = budget?.is_exceeded
    ? colors.expense
    : budget?.is_warning
    ? colors.warning
    : colors.income;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('budgetDetail')} subtitle="Theo dõi chi tiết hạn mức thực tế từ MySQL" />
      {loading || !budget ? (
        <LoadingView />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
          ]}
        >
          <FintechCard style={{ gap: 12 }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>{budget.name}</Text>
                <Text style={[styles.sub, { color: colors.subtext }]}>
                  Kỳ ngân sách: {budget.start_date} đến {budget.end_date}
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: budget.is_exceeded
                      ? colors.expenseSurface
                      : budget.is_warning
                      ? colors.warningSurface
                      : colors.incomeSurface,
                  },
                ]}
              >
                <Text style={[styles.badgeText, { color: mainBarColor }]}>
                  {budget.usage_percent}%
                </Text>
              </View>
            </View>

            <View style={[styles.track, { backgroundColor: colors.surfaceVariant }]}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${Math.min(Math.max(budget.usage_percent, 0), 100)}%`,
                    backgroundColor: mainBarColor,
                  },
                ]}
              />
            </View>

            <View style={styles.kpiGrid}>
              <View style={[styles.kpiBox, { backgroundColor: colors.surfaceVariant }]}>
                <Text style={[styles.kpiLbl, { color: colors.subtext }]}>Tổng hạn mức</Text>
                <Text style={[styles.kpiVal, { color: colors.text }]}>
                  {formatCurrency(budget.total_limit, budget.currency)}
                </Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.expenseSurface }]}>
                <Text style={[styles.kpiLbl, { color: colors.subtext }]}>Đã chi tiêu</Text>
                <Text style={[styles.kpiVal, { color: colors.expense }]}>
                  {formatCurrency(budget.spent_amount, budget.currency)}
                </Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.incomeSurface }]}>
                <Text style={[styles.kpiLbl, { color: colors.subtext }]}>Còn lại</Text>
                <Text style={[styles.kpiVal, { color: colors.income }]}>
                  {formatCurrency(budget.remaining_amount, budget.currency)}
                </Text>
              </View>
            </View>

            <Divider />

            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Chi tiết hạn mức theo danh mục ({(budget.categories || []).length})
            </Text>

            <View style={{ gap: 10 }}>
              {(budget.categories || []).map((bc) => {
                const barColor = bc.is_exceeded
                  ? colors.expense
                  : bc.is_warning
                  ? colors.warning
                  : colors.primary;
                return (
                  <View
                    key={bc.uuid || bc.id}
                    style={[
                      styles.catItem,
                      { backgroundColor: colors.surfaceVariant, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.rowBetween}>
                      <Text style={{ fontWeight: '700', color: colors.text }}>
                        {bc.category?.name}
                      </Text>
                      <Text style={{ fontWeight: '700', color: barColor }}>
                        {bc.usage_percent}%
                      </Text>
                    </View>
                    <View style={[styles.miniTrack, { backgroundColor: colors.surface }]}>
                      <View
                        style={[
                          styles.miniFill,
                          {
                            width: `${Math.min(Math.max(bc.usage_percent, 0), 100)}%`,
                            backgroundColor: barColor,
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.rowBetween}>
                      <Text style={{ fontSize: 12, color: colors.subtext }}>
                        Đã chi: {formatCurrency(bc.spent_amount, budget.currency)}
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.subtext }}>
                        Hạn mức: {formatCurrency(bc.limit_amount, budget.currency)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <Button
              mode="outlined"
              textColor={colors.expense}
              icon="delete-outline"
              style={{ marginTop: 6, borderColor: colors.expense, borderRadius: 12 }}
              onPress={() => setConfirmDelete(true)}
            >
              {t('delete')}
            </Button>
          </FintechCard>
        </ScrollView>
      )}
      <ConfirmDeleteDialog
        visible={confirmDelete}
        onDismiss={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  title: { fontSize: 19, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 3 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  badgeText: { fontSize: 13, fontWeight: '800' },
  track: { height: 10, borderRadius: 5, overflow: 'hidden', width: '100%' },
  fill: { height: '100%', borderRadius: 5 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiBox: { flex: 1, minWidth: 140, borderRadius: 12, padding: 12 },
  kpiLbl: { fontSize: 12, fontWeight: '600' },
  kpiVal: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  catItem: { padding: 12, borderRadius: 12, borderWidth: 1, gap: 8 },
  miniTrack: { height: 7, borderRadius: 4, overflow: 'hidden', width: '100%' },
  miniFill: { height: '100%', borderRadius: 4 },
});
