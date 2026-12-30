import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput as RNTextInput, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader, SectionHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function WalletTransferScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding } = useResponsiveLayout();
  const { wallets, transfers, fetchTransfers, refreshAllData, t } = useAppStore();

  const [fromWalletId, setFromWalletId] = useState<number>(wallets[0]?.id || 0);
  const [toWalletId, setToWalletId] = useState<number>(wallets[1]?.id || wallets[0]?.id || 0);
  const [sourceAmount, setSourceAmount] = useState('');
  const [transferFee, setTransferFee] = useState('0');
  const [exchangeRate, setExchangeRate] = useState('1');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchTransfers();
  }, []);

  useEffect(() => {
    if (!fromWalletId && wallets.length > 0) {
      setFromWalletId(wallets[0].id);
    }
    if (!toWalletId && wallets.length > 0) {
      setToWalletId(wallets[1]?.id || wallets[0].id);
    }
  }, [wallets, fromWalletId, toWalletId]);

  const fromWallet = wallets.find((w) => w.id === fromWalletId);
  const toWallet = wallets.find((w) => w.id === toWalletId);
  const isDifferentCurrency =
    fromWallet && toWallet && fromWallet.currency_id !== toWallet.currency_id;

  useEffect(() => {
    if (fromWallet && toWallet) {
      if (fromWallet.currency_id === toWallet.currency_id) {
        setExchangeRate('1');
      } else {
        apiClient
          .get('/currencies/convert', {
            params: {
              from_code: fromWallet.currency?.code,
              to_code: toWallet.currency?.code,
              amount: 1,
            },
          })
          .then((res) => setExchangeRate(String(Number(res.data.data.exchange_rate))))
          .catch(() => {});
      }
    }
  }, [fromWalletId, toWalletId]);

  const handleSwapWallets = () => {
    const tmp = fromWalletId;
    setFromWalletId(toWalletId);
    setToWalletId(tmp);
  };

  const handleTransfer = async () => {
    setErrorMsg('');
    if (fromWalletId === toWalletId) {
      setErrorMsg('Ví nguồn và ví nhận không được trùng nhau.');
      return;
    }
    if (!sourceAmount || Number(sourceAmount) <= 0) {
      setErrorMsg('Vui lòng nhập số tiền chuyển lớn hơn 0.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.post('/wallet-transfers', {
        from_wallet_id: fromWalletId,
        to_wallet_id: toWalletId,
        source_amount: Number(sourceAmount),
        transfer_fee: Number(transferFee || 0),
        exchange_rate: isDifferentCurrency ? Number(exchangeRate) : 1,
        transfer_date: new Date().toISOString(),
        note: note.trim() || null,
      });
      await Promise.all([refreshAllData(), fetchTransfers()]);
      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('transferMoney')}
        subtitle="Chuyển tiền nội bộ trong DB Transaction (không tính vào thu/chi)"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: 720 },
        ]}
      >
        <FintechCard style={{ gap: 14 }}>
          {/* Source Wallet */}
          <View>
            <Text style={[styles.label, { color: colors.subtext }]}>VÍ NGUỒN (TRỪ TIỀN)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.walletList}>
              {wallets.map((w) => {
                const active = fromWalletId === w.id;
                return (
                  <TouchableOpacity
                    key={w.id}
                    onPress={() => setFromWalletId(w.id)}
                    style={[
                      styles.walletChip,
                      {
                        backgroundColor: active ? colors.transferSurface : colors.background,
                        borderColor: active ? colors.transfer : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.walletChipTitle, { color: colors.text }]}>{w.name}</Text>
                    <Text style={[styles.walletChipBal, { color: colors.subtext }]}>
                      {formatCurrency(w.current_balance, w.currency)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Swap Direction Divider */}
          <View style={styles.swapRow}>
            <View style={[styles.swapLine, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              onPress={handleSwapWallets}
              style={[styles.swapBtn, { backgroundColor: colors.transfer }]}
            >
              <MaterialCommunityIcons name="swap-vertical" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={[styles.swapLine, { backgroundColor: colors.border }]} />
          </View>

          {/* Destination Wallet */}
          <View>
            <Text style={[styles.label, { color: colors.subtext }]}>VÍ NHẬN (CỘNG TIỀN)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.walletList}>
              {wallets.map((w) => {
                const active = toWalletId === w.id;
                return (
                  <TouchableOpacity
                    key={w.id}
                    onPress={() => setToWalletId(w.id)}
                    style={[
                      styles.walletChip,
                      {
                        backgroundColor: active ? colors.incomeSurface : colors.background,
                        borderColor: active ? colors.income : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.walletChipTitle, { color: colors.text }]}>{w.name}</Text>
                    <Text style={[styles.walletChipBal, { color: colors.subtext }]}>
                      {w.currency?.code} • {formatCurrency(w.current_balance, w.currency)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Big Transfer Amount */}
          <View style={[styles.amountBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.subtext, marginBottom: 4 }]}>
              SỐ TIỀN CHUYỂN ({fromWallet?.currency?.code || 'VND'})
            </Text>
            <RNTextInput
              value={sourceAmount}
              onChangeText={setSourceAmount}
              placeholder="0"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              style={[styles.bigInput, { color: colors.transfer }]}
            />
          </View>

          {isDifferentCurrency ? (
            <View style={[styles.fxBox, { backgroundColor: colors.primarySoft }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <MaterialCommunityIcons name="currency-usd" size={18} color={colors.primary} />
                <Text style={{ fontWeight: '800', color: colors.primary, fontSize: 13 }}>
                  Chuyển tiền khác loại tiền tệ ({fromWallet?.currency?.code} → {toWallet?.currency?.code})
                </Text>
              </View>
              <TextInput
                mode="outlined"
                label={`Tỷ giá (1 ${fromWallet?.currency?.code} = ? ${toWallet?.currency?.code})`}
                value={exchangeRate}
                onChangeText={setExchangeRate}
                keyboardType="numeric"
                outlineStyle={{ borderRadius: 12 }}
              />
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, marginTop: 8 }}>
                Ví nhận sẽ cộng:{' '}
                <Text style={{ color: colors.income }}>
                  +{formatCurrency(Number(sourceAmount || 0) * Number(exchangeRate || 1), toWallet?.currency)}
                </Text>
              </Text>
            </View>
          ) : null}

          <TextInput
            mode="outlined"
            label={`Phí chuyển tiền (${fromWallet?.currency?.code || 'VND'})`}
            value={transferFee}
            onChangeText={setTransferFee}
            keyboardType="numeric"
            outlineStyle={{ borderRadius: 12 }}
          />
          <TextInput
            mode="outlined"
            label="Ghi chú chuyển tiền"
            value={note}
            onChangeText={setNote}
            outlineStyle={{ borderRadius: 12 }}
          />

          {errorMsg ? <HelperText type="error" visible>{errorMsg}</HelperText> : null}

          <Button
            mode="contained"
            buttonColor={colors.transfer}
            textColor="#FFFFFF"
            icon="swap-horizontal"
            onPress={handleTransfer}
            loading={saving}
            contentStyle={{ height: 50 }}
            style={{ borderRadius: 14 }}
          >
            Xác nhận chuyển tiền
          </Button>
        </FintechCard>

        <SectionHeader title={`Lịch sử chuyển tiền nội bộ (${transfers.length})`} />
        {transfers.length === 0 ? (
          <FintechCard>
            <Text style={{ color: colors.subtext, textAlign: 'center', fontSize: 13 }}>
              Chưa có giao dịch chuyển tiền nào.
            </Text>
          </FintechCard>
        ) : (
          <FintechCard padded={false}>
            {transfers.map((tr, idx) => (
              <View
                key={tr.uuid || tr.id}
                style={[
                  styles.historyRow,
                  idx < transfers.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.historyIcon, { backgroundColor: colors.transferSurface }]}>
                  <MaterialCommunityIcons name="swap-horizontal" size={18} color={colors.transfer} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyTitle, { color: colors.text }]}>
                    {tr.from_wallet?.name} → {tr.to_wallet?.name}
                  </Text>
                  <Text style={{ fontSize: 11.5, color: colors.subtext, marginTop: 2 }}>
                    Phí: {formatCurrency(tr.transfer_fee, tr.from_currency)} • {formatDate(tr.transfer_date, true)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.historyAmt, { color: colors.text }]}>
                    {formatCurrency(tr.source_amount, tr.from_currency)}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.income, fontWeight: '700' }}>
                    +{formatCurrency(tr.destination_amount, tr.to_currency)}
                  </Text>
                </View>
              </View>
            ))}
          </FintechCard>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingBottom: 40 },
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 0.7, marginBottom: 8 },
  walletList: { gap: 10 },
  walletChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, borderWidth: 1.5, minWidth: 145 },
  walletChipTitle: { fontSize: 13, fontWeight: '700' },
  walletChipBal: { fontSize: 11.5, marginTop: 2, fontVariant: ['tabular-nums'] },
  swapRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  swapLine: { flex: 1, height: 1 },
  swapBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  amountBox: { borderRadius: 14, borderWidth: 1, padding: 14 },
  bigInput: { fontSize: 30, fontWeight: '800', paddingVertical: 2, fontVariant: ['tabular-nums'] },
  fxBox: { borderRadius: 14, padding: 14 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  historyIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  historyTitle: { fontSize: 13.5, fontWeight: '700' },
  historyAmt: { fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
