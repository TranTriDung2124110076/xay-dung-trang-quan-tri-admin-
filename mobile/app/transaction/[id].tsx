import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, Text, useTheme } from 'react-native-paper';
import { apiClient } from '../../src/api/client';
import { ConfirmDeleteDialog, LoadingView, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { Transaction } from '../../src/types';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const { user, refreshAllData, t } = useAppStore();

  const [tx, setTx] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      apiClient
        .get(`/transactions/${id}`)
        .then((res) => {
          if (active) setTx(res.data.data);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [id])
  );

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiClient.delete(`/transactions/${id}`);
      setConfirmDelete(false);
      await refreshAllData();
      router.back();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('transactionDetail')} />
      {loading || !tx ? (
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
              <Text
                variant="headlineSmall"
                style={{
                  fontWeight: 'bold',
                  color: tx.type === 'income' ? '#2E7D32' : '#C62828',
                }}
              >
                {tx.type === 'income' ? '+' : '-'}
                {formatCurrency(tx.amount, tx.currency)}
              </Text>
              <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>
                {tx.title || tx.category?.name}
              </Text>
              <Divider />

              <View style={styles.row}>
                <Text style={styles.label}>Loại giao dịch:</Text>
                <Text style={styles.value}>{tx.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Ví tiền:</Text>
                <Text style={styles.value}>{tx.wallet?.name}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Danh mục:</Text>
                <Text style={styles.value}>{tx.category?.name}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Thời gian:</Text>
                <Text style={styles.value}>{formatDate(tx.transaction_date, true)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Tỷ giá lịch sử:</Text>
                <Text style={styles.value}>{Number(tx.exchange_rate).toFixed(4)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Quy đổi tiền tệ chính:</Text>
                <Text style={styles.value}>{formatCurrency(tx.converted_amount, user?.primary_currency)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Mã UUID đồng bộ:</Text>
                <Text style={[styles.value, { fontSize: 11 }]}>{tx.uuid}</Text>
              </View>

              {tx.note ? (
                <View>
                  <Text style={styles.label}>Ghi chú:</Text>
                  <Text style={{ marginTop: 4 }}>{tx.note}</Text>
                </View>
              ) : null}

              {tx.images && tx.images.length > 0 ? (
                <View style={{ gap: 8 }}>
                  <Text style={styles.label}>Ảnh hóa đơn đính kèm:</Text>
                  {tx.images.map((img) => (
                    <Image
                      key={img.uuid}
                      source={{ uri: img.image_url || img.local_uri || '' }}
                      style={styles.receiptImg}
                    />
                  ))}
                </View>
              ) : null}

              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                <Button
                  mode="contained"
                  icon="pencil"
                  style={{ flex: 1 }}
                  onPress={() => router.push(`/transaction/edit/${tx.id}`)}
                >
                  {t('edit')}
                </Button>
                <Button
                  mode="outlined"
                  textColor="#C62828"
                  icon="delete"
                  style={{ flex: 1, borderColor: '#C62828' }}
                  onPress={() => setConfirmDelete(true)}
                >
                  {t('delete')}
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
        loading={deleting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16 },
  card: { borderRadius: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  label: { opacity: 0.7 },
  value: { fontWeight: 'bold' },
  receiptImg: { width: '100%', height: 220, borderRadius: 10 },
});