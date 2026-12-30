import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, IconButton, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import {
  ConfirmDeleteDialog,
  EmptyState,
  FintechCard,
  ScreenHeader,
} from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';

const FREQ_LABELS: Record<string, string> = {
  daily: 'Hàng ngày',
  weekly: 'Hàng tuần',
  monthly: 'Hàng tháng',
  yearly: 'Hàng năm',
};

export default function RecurringTransactionsScreen() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const {
    wallets,
    categories,
    recurringTransactions,
    fetchRecurringTransactions,
    refreshAllData,
    t,
  } = useAppStore();

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const filteredCategories = categories.filter((c) => c.type === type);

  const [walletId, setWalletId] = useState<number>(wallets[0]?.id || 0);
  const [categoryId, setCategoryId] = useState<number>(filteredCategories[0]?.id || 0);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [recordingId, setRecordingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetchRecurringTransactions();
  }, []);

  useEffect(() => {
    if (!walletId && wallets.length > 0) {
      setWalletId(wallets[0].id);
    }
  }, [wallets, walletId]);

  useEffect(() => {
    const valid = filteredCategories.some((c) => c.id === categoryId);
    if (!valid && filteredCategories.length > 0) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [type, categories.length]);

  const handleCreate = async () => {
    setErr('');
    setMsg('');
    if (!walletId || !categoryId) {
      setErr('Vui lòng chọn ví và danh mục cho giao dịch định kỳ.');
      return;
    }
    if (!title.trim() || Number(amount) <= 0) {
      setErr('Vui lòng nhập tiêu đề và số tiền lớn hơn 0.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.post('/recurring-transactions', {
        wallet_id: walletId,
        category_id: categoryId,
        title: title.trim(),
        type,
        amount: Number(amount),
        frequency,
        start_date: startDate,
      });
      setTitle('');
      setAmount('');
      await fetchRecurringTransactions();
      setMsg('Đã tạo giao dịch định kỳ và lưu lên MySQL thành công.');
    } catch (e: any) {
      setErr(extractApiError(e));
    } finally {
      setSaving(false);
    }
  };

  const handleRecordNow = async (recId: number) => {
    setErr('');
    setMsg('');
    setRecordingId(recId);
    try {
      const res = await apiClient.post(`/recurring-transactions/${recId}/record`);
      setMsg(res.data.message || 'Đã ghi nhận giao dịch kỳ này thành công.');
      await Promise.all([fetchRecurringTransactions(), refreshAllData()]);
    } catch (e: any) {
      setErr(extractApiError(e));
    } finally {
      setRecordingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setErr('');
    setMsg('');
    try {
      await apiClient.delete(`/recurring-transactions/${deleteId}`);
      setDeleteId(null);
      await fetchRecurringTransactions();
      setMsg('Đã xóa lịch giao dịch định kỳ.');
    } catch (e: any) {
      setErr(extractApiError(e));
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('recurringTransactions')}
        subtitle="Thiết lập khoản thu/chi lặp lại tự động chống trùng lặp"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        <FintechCard style={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Tạo lịch giao dịch định kỳ mới
          </Text>

          {/* Loại Thu / Chi */}
          <View style={styles.pillRow}>
            {(['expense', 'income'] as const).map((tKey) => {
              const active = type === tKey;
              const activeColor = tKey === 'expense' ? colors.expense : colors.income;
              const activeBg = tKey === 'expense' ? colors.expenseSurface : colors.incomeSurface;
              return (
                <TouchableOpacity
                  key={tKey}
                  onPress={() => setType(tKey)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? activeBg : colors.surfaceVariant,
                      borderColor: active ? activeColor : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: active ? activeColor : colors.subtext, fontWeight: '700', fontSize: 13 }}>
                    {tKey === 'expense' ? 'Chi định kỳ' : 'Thu định kỳ'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Chọn Ví */}
          <Text style={[styles.fieldLabel, { color: colors.subtext }]}>Ví thanh toán:</Text>
          <View style={styles.pillRow}>
            {wallets.map((w) => {
              const active = walletId === w.id;
              return (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => setWalletId(w.id)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.surfaceVariant,
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '600', fontSize: 13 }}>
                    {w.name} ({w.currency?.code || 'VND'})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Chọn Danh mục */}
          <Text style={[styles.fieldLabel, { color: colors.subtext }]}>Danh mục:</Text>
          <View style={styles.pillRow}>
            {filteredCategories.map((c) => {
              const active = categoryId === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCategoryId(c.id)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? `${c.color || colors.primary}22` : colors.surfaceVariant,
                      borderColor: active ? c.color || colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: active ? c.color || colors.primary : colors.text, fontWeight: '600', fontSize: 13 }}>
                    {c.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Chu kỳ */}
          <Text style={[styles.fieldLabel, { color: colors.subtext }]}>Chu kỳ lặp lại:</Text>
          <View style={styles.pillRow}>
            {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((f) => {
              const active = frequency === f;
              return (
                <TouchableOpacity
                  key={f}
                  onPress={() => setFrequency(f)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.surfaceVariant,
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '600', fontSize: 13 }}>
                    {FREQ_LABELS[f]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            mode="outlined"
            label="Tên khoản thu/chi định kỳ *"
            placeholder="VD: Tiền trọ hàng tháng, Lương thực tập..."
            value={title}
            onChangeText={setTitle}
          />

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              mode="outlined"
              label="Số tiền *"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              style={{ flex: 1 }}
            />
            <TextInput
              mode="outlined"
              label="Ngày bắt đầu (YYYY-MM-DD)"
              value={startDate}
              onChangeText={setStartDate}
              style={{ flex: 1 }}
            />
          </View>

          {err ? <HelperText type="error">{err}</HelperText> : null}
          {msg ? (
            <Text style={{ color: colors.income, fontWeight: '600', fontSize: 13 }}>{msg}</Text>
          ) : null}

          <Button
            mode="contained"
            buttonColor={colors.primary}
            textColor="#FFFFFF"
            icon="calendar-plus"
            onPress={handleCreate}
            loading={saving}
            style={{ borderRadius: 12 }}
          >
            {t('save')}
          </Button>
        </FintechCard>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Danh sách lịch định kỳ ({recurringTransactions.length})
        </Text>

        {recurringTransactions.length === 0 ? (
          <EmptyState
            icon="calendar-refresh"
            title="Chưa có giao dịch định kỳ"
            message="Tạo khoản thu hoặc chi cố định hàng tháng (tiền nhà, Internet, lương...) để ghi nhận nhanh."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {recurringTransactions.map((r) => {
              const isInc = r.type === 'income';
              return (
                <FintechCard key={r.uuid || r.id} style={{ gap: 10 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <View
                        style={[
                          styles.itemIcon,
                          { backgroundColor: isInc ? colors.incomeSurface : colors.expenseSurface },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={isInc ? 'calendar-arrow-left' : 'calendar-arrow-right'}
                          size={20}
                          color={isInc ? colors.income : colors.expense}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: '700', fontSize: 15, color: colors.text }}>
                          {r.title}
                        </Text>
                        <Text style={{ color: colors.subtext, fontSize: 12, marginTop: 2 }}>
                          {FREQ_LABELS[r.frequency] || r.frequency} • Kỳ tiếp theo: {r.next_due_date}
                        </Text>
                      </View>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text
                        style={{
                          fontWeight: '800',
                          fontSize: 15,
                          color: isInc ? colors.income : colors.expense,
                        }}
                      >
                        {isInc ? '+' : '-'}
                        {formatCurrency(r.amount, r.currency)}
                      </Text>
                      <IconButton
                        icon="delete-outline"
                        iconColor={colors.expense}
                        size={20}
                        onPress={() => setDeleteId(r.id)}
                      />
                    </View>
                  </View>

                  <Button
                    mode="outlined"
                    compact
                    icon="check-circle-outline"
                    textColor={colors.primary}
                    style={{ borderColor: colors.border, borderRadius: 10 }}
                    loading={recordingId === r.id}
                    disabled={recordingId === r.id}
                    onPress={() => handleRecordNow(r.id)}
                  >
                    Ghi nhận kỳ này vào MySQL (Chống trùng lặp)
                  </Button>
                </FintechCard>
              );
            })}
          </View>
        )}
      </ScrollView>

      <ConfirmDeleteDialog
        visible={deleteId !== null}
        title="Xóa lịch giao dịch định kỳ?"
        message="Các giao dịch đã ghi nhận trước đó sẽ vẫn được giữ nguyên."
        onDismiss={() => setDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  fieldLabel: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  itemIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
