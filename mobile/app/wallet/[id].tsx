import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, HelperText, Switch, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { ConfirmDeleteDialog, LoadingView, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { Wallet } from '../../src/types';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function WalletDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const { refreshAllData, t } = useAppStore();

  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [name, setName] = useState('');
  const [initialBalance, setInitialBalance] = useState('0');
  const [interestRate, setInterestRate] = useState('0');
  const [note, setNote] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiClient
      .get(`/wallets/${id}`)
      .then((res) => {
        const w: Wallet = res.data.data;
        setWallet(w);
        setName(w.name);
        setInitialBalance(String(Number(w.initial_balance)));
        setInterestRate(String(Number(w.interest_rate || 0)));
        setNote(w.note || '');
        setIsActive(w.is_active);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async () => {
    setErrorMsg('');
    if (wallet?.type === 'bank' && wallet.currency?.code === 'VND') {
      const rate = Number(interestRate);
      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        setErrorMsg('Lãi suất ước tính phải từ 0% đến 100%/năm.');
        return;
      }
    }

    setSaving(true);
    try {
      await apiClient.put(`/wallets/${id}`, {
        name: name.trim(),
        initial_balance: Number(initialBalance || 0),
        note: note.trim() || null,
        is_active: isActive,
        ...(wallet?.type === 'bank' && wallet.currency?.code === 'VND'
          ? { interest_rate: Number(interestRate) }
          : {}),
      });
      await refreshAllData();
      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await apiClient.delete(`/wallets/${id}`);
      setConfirmDelete(false);
      await refreshAllData();
      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
      setConfirmDelete(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('walletDetail')} />
      {loading || !wallet ? (
        <LoadingView />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: horizontalPadding, width: '100%', maxWidth: 680, alignSelf: 'center' },
          ]}
        >
          <Card style={styles.card}>
            <Card.Content style={{ gap: 12 }}>
              <Text variant="labelMedium" style={{ opacity: 0.7 }}>
                Số dư hiện tại ({wallet.currency?.code})
              </Text>
              <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                {formatCurrency(wallet.current_balance, wallet.currency)}
              </Text>
              <Text variant="labelSmall" style={{ opacity: 0.6 }}>
                Ngày tạo: {formatDate(wallet.created_at, true)} • UUID: {wallet.uuid}
              </Text>
              {wallet.type === 'bank' && wallet.currency?.code === 'VND' ? (
                <>
                  <TextInput
                    mode="outlined"
                    label="Lãi suất ước tính (%/năm)"
                    value={interestRate}
                    onChangeText={setInterestRate}
                    keyboardType="decimal-pad"
                  />
                  <Text variant="bodySmall" style={{ opacity: 0.7 }}>
                    Đã cộng dồn: {formatCurrency(wallet.accrued_interest || '0', wallet.currency)}. Lãi được tính mỗi ngày và cộng vào số dư cuối tháng; đây là ước tính, không phải lãi ngân hàng xác nhận.
                  </Text>
                </>
              ) : null}
              <Divider />

              <TextInput mode="outlined" label="Tên ví *" value={name} onChangeText={setName} />
              <TextInput
                mode="outlined"
                label="Số dư ban đầu"
                value={initialBalance}
                onChangeText={setInitialBalance}
                keyboardType="numeric"
              />
              <TextInput mode="outlined" label="Ghi chú" value={note} onChangeText={setNote} />

              <View style={styles.switchRow}>
                <Text>Trạng thái hoạt động:</Text>
                <Switch value={isActive} onValueChange={setIsActive} />
              </View>

              {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Button mode="contained" style={{ flex: 1 }} onPress={handleUpdate} loading={saving}>
                  {t('save')}
                </Button>
                <Button
                  mode="outlined"
                  textColor="#C62828"
                  style={{ flex: 1, borderColor: '#C62828' }}
                  onPress={() => setConfirmDelete(true)}
                >
                  Xóa mềm ví
                </Button>
              </View>
            </Card.Content>
          </Card>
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
  content: { padding: 16 },
  card: { borderRadius: 14 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});