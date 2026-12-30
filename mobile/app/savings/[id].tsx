import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Divider, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import {
  ConfirmDeleteDialog,
  FintechCard,
  LoadingView,
  ScreenHeader,
} from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { SavingsGoal } from '../../src/types';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function SavingsGoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { wallets, refreshAllData, fetchSavingsGoals, t } = useAppStore();

  const [goal, setGoal] = useState<SavingsGoal | null>(null);
  const [fromWalletId, setFromWalletId] = useState<number | null>(wallets[0]?.id || null);
  const [contribAmount, setContribAmount] = useState('');
  const [contribNote, setContribNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadGoal = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/savings-goals/${id}`);
      setGoal(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoal();
  }, [id]);

  const handleAddContribution = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!contribAmount || Number(contribAmount) <= 0) {
      setErrorMsg('Vui lòng nhập số tiền đóng góp lớn hơn 0.');
      return;
    }

    setAdding(true);
    try {
      const res = await apiClient.post(`/savings-goals/${id}/contributions`, {
        from_wallet_id: fromWalletId,
        amount: Number(contribAmount),
        note: contribNote.trim() || null,
      });
      setGoal(res.data.data.goal);
      setContribAmount('');
      setContribNote('');
      setSuccessMsg('Đã ghi nhận khoản đóng góp tiết kiệm lên MySQL thành công.');
      await Promise.all([refreshAllData(), fetchSavingsGoals()]);
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteGoal = async () => {
    await apiClient.delete(`/savings-goals/${id}`);
    setConfirmDelete(false);
    await fetchSavingsGoals();
    router.back();
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('savingsGoalDetail')}
        subtitle="Theo dõi tiến độ & ghi nhận đóng góp trực tiếp lên MySQL"
      />
      {loading || !goal ? (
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
                <Text style={[styles.title, { color: colors.text }]}>{goal.name}</Text>
                <Text style={[styles.sub, { color: colors.subtext }]}>
                  Hạn chót: {goal.deadline_date}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: colors.incomeSurface }]}>
                <Text style={[styles.badgeText, { color: colors.income }]}>
                  {goal.progress_percent}%
                </Text>
              </View>
            </View>

            <View style={[styles.track, { backgroundColor: colors.surfaceVariant }]}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${Math.min(Math.max(goal.progress_percent, 0), 100)}%`,
                    backgroundColor: colors.income,
                  },
                ]}
              />
            </View>

            <View style={styles.kpiGrid}>
              <View style={[styles.kpiBox, { backgroundColor: colors.incomeSurface }]}>
                <Text style={[styles.kpiLbl, { color: colors.subtext }]}>Đã tích lũy</Text>
                <Text style={[styles.kpiVal, { color: colors.income }]}>
                  {formatCurrency(goal.current_amount, goal.currency)}
                </Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.surfaceVariant }]}>
                <Text style={[styles.kpiLbl, { color: colors.subtext }]}>Mục tiêu</Text>
                <Text style={[styles.kpiVal, { color: colors.text }]}>
                  {formatCurrency(goal.target_amount, goal.currency)}
                </Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.kpiLbl, { color: colors.subtext }]}>Còn thiếu</Text>
                <Text style={[styles.kpiVal, { color: colors.primary }]}>
                  {formatCurrency(goal.remaining_amount, goal.currency)}
                </Text>
              </View>
            </View>

            <Divider />

            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Ghi nhận số tiền đóng góp mới
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.subtext }}>
              Trích từ ví nguồn (tùy chọn):
            </Text>
            <View style={styles.pillRow}>
              {wallets.map((w) => {
                const active = fromWalletId === w.id;
                return (
                  <TouchableOpacity
                    key={w.id}
                    onPress={() => setFromWalletId(active ? null : w.id)}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surfaceVariant,
                        borderColor: active ? colors.primary : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? colors.primary : colors.text,
                        fontWeight: '600',
                        fontSize: 13,
                      }}
                    >
                      {w.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TextInput
              mode="outlined"
              label="Số tiền đóng góp *"
              value={contribAmount}
              onChangeText={setContribAmount}
              keyboardType="numeric"
            />
            <TextInput
              mode="outlined"
              label="Ghi chú đóng góp"
              value={contribNote}
              onChangeText={setContribNote}
            />

            {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}
            {successMsg ? (
              <Text style={{ color: colors.income, fontWeight: '600', fontSize: 13 }}>
                {successMsg}
              </Text>
            ) : null}

            <Button
              mode="contained"
              buttonColor={colors.income}
              textColor="#FFFFFF"
              icon="piggy-bank-outline"
              onPress={handleAddContribution}
              loading={adding}
              style={{ borderRadius: 12 }}
            >
              Đóng góp vào mục tiêu
            </Button>

            {Array.isArray((goal as any).contributions) && (goal as any).contributions.length > 0 ? (
              <>
                <Divider style={{ marginVertical: 4 }} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Lịch sử đóng góp ({(goal as any).contributions.length})
                </Text>
                {(goal as any).contributions.map((c: any) => (
                  <View
                    key={c.id}
                    style={[styles.historyRow, { borderBottomColor: colors.border }]}
                  >
                    <View>
                      <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13 }}>
                        {c.note || 'Đóng góp tiết kiệm'}
                      </Text>
                      <Text style={{ color: colors.subtext, fontSize: 11 }}>
                        {formatDate(c.contributed_at || c.created_at, true)}
                      </Text>
                    </View>
                    <Text style={{ color: colors.income, fontWeight: '700', fontSize: 14 }}>
                      +{formatCurrency(c.amount, goal.currency)}
                    </Text>
                  </View>
                ))}
              </>
            ) : null}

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
        onConfirm={handleDeleteGoal}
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
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5 },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
});
