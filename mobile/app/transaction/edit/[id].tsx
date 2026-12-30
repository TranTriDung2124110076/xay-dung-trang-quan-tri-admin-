import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../../src/api/client';
import { LoadingView, ScreenHeader } from '../../../src/components/AppUI';
import { useResponsiveLayout } from '../../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../../src/store/useAppStore';

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const { wallets, categories, refreshAllData, t } = useAppStore();

  const [loading, setLoading] = useState(true);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [walletId, setWalletId] = useState<number>(0);
  const [categoryId, setCategoryId] = useState<number>(0);
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [txDate, setTxDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiClient
      .get(`/transactions/${id}`)
      .then((res) => {
        const tx = res.data.data;
        setType(tx.type);
        setWalletId(tx.wallet_id);
        setCategoryId(tx.category_id);
        setAmount(String(Number(tx.amount)));
        setTitle(tx.title || '');
        setNote(tx.note || '');
        setTxDate((tx.transaction_date || '').slice(0, 16).replace('T', ' '));
      })
      .finally(() => setLoading(false));
  }, [id]);

  const filteredCats = categories.filter((c) => c.type === type);

  const handleUpdate = async () => {
    setErrorMsg('');
    if (!amount || Number(amount) <= 0) {
      setErrorMsg('Số tiền giao dịch phải lớn hơn 0.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.put(`/transactions/${id}`, {
        wallet_id: walletId,
        category_id: categoryId,
        type,
        amount: Number(amount),
        title: title.trim() || null,
        note: note.trim() || null,
        transaction_date: txDate,
      });
      await refreshAllData();
      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('editTransaction')} />
      {loading ? (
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
              <Text variant="labelLarge">Ví giao dịch:</Text>
              <View style={styles.chipRow}>
                {wallets.map((w) => (
                  <Chip key={w.id} selected={walletId === w.id} onPress={() => setWalletId(w.id)}>
                    {w.name}
                  </Chip>
                ))}
              </View>

              <Text variant="labelLarge">Danh mục:</Text>
              <View style={styles.chipRow}>
                {filteredCats.map((c) => (
                  <Chip key={c.id} selected={categoryId === c.id} onPress={() => setCategoryId(c.id)}>
                    {c.name}
                  </Chip>
                ))}
              </View>

              <TextInput
                mode="outlined"
                label="Số tiền *"
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
              />
              <TextInput mode="outlined" label="Tiêu đề" value={title} onChangeText={setTitle} />
              <TextInput mode="outlined" label="Ngày giờ" value={txDate} onChangeText={setTxDate} />
              <TextInput mode="outlined" label="Ghi chú" value={note} onChangeText={setNote} multiline />

              {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}

              <Button mode="contained" onPress={handleUpdate} loading={saving}>
                {t('save')}
              </Button>
            </Card.Content>
          </Card>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16 },
  card: { borderRadius: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});