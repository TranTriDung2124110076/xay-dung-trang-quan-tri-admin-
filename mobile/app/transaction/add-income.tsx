import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, TextInput as RNTextInput, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';
import { Currency } from '../../src/types';
import { appendImageToFormData } from '../../src/utils/upload';

function formatLocalDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toUtcDateTime(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day, hour, minute] = match.map(Number);
  const date = new Date(year, month - 1, day, hour, minute);
  const isValid = (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hour &&
    date.getMinutes() === minute
  );
  return isValid ? date.toISOString() : null;
}

function normalizeAmount(value: string, currency?: Currency): string {
  const decimals = currency?.decimal_places ?? 0;
  const thousandSeparator = currency?.thousand_separator ?? '.';
  const decimalSeparator = currency?.decimal_separator ?? ',';
  const withoutThousands = thousandSeparator ? value.split(thousandSeparator).join('') : value;

  if (decimals <= 0) return withoutThousands.replace(/\D/g, '');

  const normalized = withoutThousands.replace(decimalSeparator, '.').replace(/[^\d.]/g, '');
  const [whole, ...fraction] = normalized.split('.');
  return fraction.length ? `${whole}.${fraction.join('').slice(0, decimals)}` : whole;
}

function getQuickAmounts(currencyCode?: string): number[] {
  if (currencyCode === 'VND') return [500000, 1000000, 2000000, 5000000];
  if (currencyCode === 'JPY' || currencyCode === 'KRW') return [10000, 50000, 100000, 500000];
  return [10, 50, 100, 500];
}

export default function AddIncomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsiveLayout();
  const { wallets, categories, createTransactionOrQueueOffline, t } = useAppStore();

  const incomeCategories = categories.filter((c) => c.type === 'income');

  const [walletId, setWalletId] = useState<number>(wallets[0]?.id || 0);
  const [categoryId, setCategoryId] = useState<number>(incomeCategories[0]?.id || 0);

  useEffect(() => {
    if (!walletId && wallets.length > 0) {
      setWalletId(wallets[0].id);
    }
  }, [wallets, walletId]);

  useEffect(() => {
    if (!categoryId && incomeCategories.length > 0) {
      setCategoryId(incomeCategories[0].id);
    }
  }, [incomeCategories.length, categoryId]);
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [txDate, setTxDate] = useState(formatLocalDateTime(new Date()));
  const [receiptAsset, setReceiptAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedOfflineMsg, setSavedOfflineMsg] = useState('');

  const selectedWallet = wallets.find((w) => w.id === walletId);
  const selectedCategory = incomeCategories.find((category) => category.id === categoryId);
  const amountValue = Number(amount);
  const amountIsValid = Number.isFinite(amountValue) && amountValue > 0;
  const quickAmounts = getQuickAmounts(selectedWallet?.currency?.code);

  const handleWalletSelect = (nextWalletId: number) => {
    const nextWallet = wallets.find((wallet) => wallet.id === nextWalletId);
    if (nextWallet?.currency?.code !== selectedWallet?.currency?.code) {
      setAmount('');
      setSavedOfflineMsg('');
    }
    setWalletId(nextWalletId);
  };

  const handlePickReceipt = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]) {
      setReceiptAsset(res.assets[0]);
    }
  };

  const handleSave = async () => {
    setErrorMsg('');
    setSavedOfflineMsg('');
    if (!walletId || !categoryId) {
      setErrorMsg('Vui lòng chọn ví tiền và danh mục thu nhập.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setErrorMsg('Số tiền thu nhập phải lớn hơn 0.');
      return;
    }
    const transactionDate = toUtcDateTime(txDate);
    if (!transactionDate) {
      setErrorMsg('Ngày giờ không hợp lệ. Vui lòng nhập theo dạng YYYY-MM-DD HH:mm.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        wallet_id: walletId,
        category_id: categoryId,
        type: 'income',
        amount: Number(amount),
        transaction_date: transactionDate,
        title: title.trim() || null,
        note: note.trim() || null,
      };

      let result: { offline: boolean };
      if (receiptAsset) {
        const formData = new FormData();
        Object.entries(payload).forEach(([k, v]) => {
          if (v !== null && v !== undefined) formData.append(k, String(v));
        });
        await appendImageToFormData(formData, 'receipt', receiptAsset, 'receipt.jpg');
        result = await createTransactionOrQueueOffline(payload, true, formData);
      } else {
        result = await createTransactionOrQueueOffline(payload, false);
      }

      if (result.offline) {
        setAmount('');
        setTitle('');
        setNote('');
        setReceiptAsset(null);
        setTxDate(formatLocalDateTime(new Date()));
        setSavedOfflineMsg('Khoản thu đã lưu trên thiết bị và sẽ đồng bộ khi có mạng.');
        return;
      }

      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('addIncome')} subtitle="Ghi nhận lương, thưởng hoặc nguồn thu mới vào ví" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: 680 },
        ]}
      >
        <FintechCard style={[styles.amountCard, { borderColor: `${colors.income}35` }]}>
          <Text style={[styles.amountCaption, { color: colors.subtext }]}>Số tiền thu nhập</Text>
          <View style={styles.amountInputRow}>
            <Text style={[styles.amountSign, { color: colors.income }]}>+</Text>
            <RNTextInput
              value={amount}
              onChangeText={(value) => setAmount(normalizeAmount(value, selectedWallet?.currency))}
              placeholder="0"
              placeholderTextColor={colors.muted}
              keyboardType={selectedWallet?.currency?.decimal_places ? 'decimal-pad' : 'numeric'}
              style={[styles.amountBigInput, { color: colors.income }]}
            />
            <View style={[styles.currencyTag, { backgroundColor: colors.incomeSurface }]}>
              <Text style={[styles.currencyTagText, { color: colors.income }]}>
                {selectedWallet?.currency?.code || 'VND'}
              </Text>
            </View>
          </View>

          <View style={styles.presetRow}>
            {quickAmounts.map((val) => (
              <TouchableOpacity
                key={val}
                onPress={() => setAmount(String(val))}
                style={[styles.presetPill, { backgroundColor: colors.surfaceVariant }]}
              >
                <Text style={[styles.presetText, { color: colors.text }]}>
                  {formatCurrency(val, selectedWallet?.currency)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {selectedWallet && amountIsValid ? (
            <Text style={[styles.balancePreview, { color: colors.subtext }]}>
              Số dư sau khi nhận: {formatCurrency(Number(selectedWallet.current_balance) + amountValue, selectedWallet.currency)}
            </Text>
          ) : null}
        </FintechCard>

        <Text style={[styles.sectionLabel, { color: colors.subtext }]}>VÍ NHẬN TIỀN</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.walletRow}>
          {wallets.map((w) => {
            const active = walletId === w.id;
            return (
              <TouchableOpacity
                key={w.id}
                onPress={() => handleWalletSelect(w.id)}
                style={[
                  styles.walletOption,
                  {
                    backgroundColor: active ? colors.incomeSurface : colors.surface,
                    borderColor: active ? colors.income : colors.border,
                  },
                ]}
              >
                <View style={[styles.walletDot, { backgroundColor: w.color || colors.income }]} />
                <View>
                  <Text style={[styles.walletOptName, { color: colors.text }]}>{w.name}</Text>
                  <Text style={[styles.walletOptBal, { color: colors.subtext }]}>
                    {formatCurrency(w.current_balance, w.currency)}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={[styles.sectionLabel, { color: colors.subtext, marginTop: 18 }]}>DANH MỤC THU NHẬP</Text>
        <FintechCard style={{ padding: 14 }}>
          <View style={styles.catGrid}>
            {incomeCategories.map((c) => {
              const active = categoryId === c.id;
              const accent = c.color || colors.income;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCategoryId(c.id)}
                  style={[
                    styles.catTile,
                    {
                      backgroundColor: active ? `${accent}1A` : 'transparent',
                      borderColor: active ? accent : 'transparent',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.catIconCircle,
                      { backgroundColor: active ? accent : `${accent}18` },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={(c.icon || 'cash-multiple') as any}
                      size={20}
                      color={active ? '#FFFFFF' : accent}
                    />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.catTileLabel,
                      { color: active ? accent : colors.text, fontWeight: active ? '700' : '600' },
                    ]}
                  >
                    {c.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </FintechCard>

        <Text style={[styles.sectionLabel, { color: colors.subtext, marginTop: 18 }]}>THÔNG TIN CHI TIẾT</Text>
        <FintechCard style={{ gap: 12 }}>
          <TextInput
            mode="outlined"
            label="Tiêu đề khoản thu (VD: Lương thực tập tháng 12)"
            value={title}
            onChangeText={setTitle}
            outlineStyle={{ borderRadius: 12 }}
          />
          {Platform.OS === 'web' ? (
            <View style={[styles.datePickerField, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="calendar-clock" size={20} color={colors.subtext} />
              {React.createElement('input', {
                type: 'datetime-local',
                'aria-label': 'Ngày giờ giao dịch',
                value: txDate.replace(' ', 'T'),
                onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                  setTxDate(event.target.value.replace('T', ' ')),
                style: {
                  flex: 1,
                  minWidth: 0,
                  height: 24,
                  color: colors.text,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: 16,
                  fontFamily: 'inherit',
                },
              })}
            </View>
          ) : (
            <TextInput
              mode="outlined"
              label="Ngày giờ giao dịch (YYYY-MM-DD HH:mm)"
              value={txDate}
              onChangeText={setTxDate}
              outlineStyle={{ borderRadius: 12 }}
              left={<TextInput.Icon icon="calendar-clock" />}
            />
          )}
          <HelperText type="info" visible>
            Hiển thị theo múi giờ thiết bị; sẽ lưu theo UTC.
          </HelperText>
          <TextInput
            mode="outlined"
            label="Ghi chú"
            value={note}
            onChangeText={setNote}
            multiline
            outlineStyle={{ borderRadius: 12 }}
          />

          <TouchableOpacity
            onPress={handlePickReceipt}
            style={[styles.receiptBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
          >
            <MaterialCommunityIcons name="paperclip" size={18} color={colors.income} />
            <Text style={[styles.receiptBtnText, { color: colors.text }]}>
              {receiptAsset ? 'Đã đính kèm 1 ảnh chứng từ' : 'Đính kèm ảnh chứng từ (tùy chọn)'}
            </Text>
          </TouchableOpacity>

          {receiptAsset ? (
            <Image source={{ uri: receiptAsset.uri }} style={styles.previewImg} />
          ) : null}
        </FintechCard>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            paddingHorizontal: horizontalPadding,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <View style={styles.footerContent}>
          {errorMsg ? <HelperText type="error" visible style={styles.footerError}>{errorMsg}</HelperText> : null}
          {savedOfflineMsg ? <Text style={[styles.savedOffline, { color: colors.income }]}>{savedOfflineMsg}</Text> : null}
          {selectedWallet && amountIsValid ? (
            <Text style={[styles.footerSummary, { color: colors.subtext }]} numberOfLines={1}>
              {selectedCategory?.name || 'Khoản thu'} · {selectedWallet.name} · {formatCurrency(amountValue, selectedWallet.currency)}
            </Text>
          ) : null}
          <Button
            mode="contained"
            buttonColor={colors.income}
            textColor="#FFFFFF"
            onPress={handleSave}
            loading={saving}
            disabled={saving || !walletId || !categoryId || !amountIsValid}
            contentStyle={{ height: 50 }}
            style={{ borderRadius: 14 }}
          >
            Lưu khoản thu
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingBottom: 24 },
  amountCard: { padding: 18, marginBottom: 18 },
  amountCaption: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  amountInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  amountSign: { fontSize: 30, fontWeight: '800' },
  amountBigInput: {
    flex: 1,
    fontSize: 34,
    fontWeight: '800',
    paddingVertical: 4,
    fontVariant: ['tabular-nums'],
  },
  currencyTag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  currencyTagText: { fontSize: 13, fontWeight: '800' },
  presetRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  presetPill: { flex: 1, paddingVertical: 7, paddingHorizontal: 2, borderRadius: 10, alignItems: 'center' },
  presetText: { fontSize: 11, fontWeight: '700' },
  balancePreview: { fontSize: 12, fontWeight: '600', marginTop: 10 },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginBottom: 8, paddingHorizontal: 4 },
  walletRow: { gap: 10, paddingVertical: 2 },
  walletOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  walletDot: { width: 10, height: 10, borderRadius: 5 },
  walletOptName: { fontSize: 13, fontWeight: '700' },
  walletOptBal: { fontSize: 11.5, marginTop: 2, fontVariant: ['tabular-nums'] },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catTile: {
    width: '30%',
    minWidth: 84,
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 6,
  },
  catIconCircle: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  catTileLabel: { fontSize: 12, textAlign: 'center' },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  receiptBtnText: { fontSize: 13, fontWeight: '700' },
  previewImg: { width: '100%', height: 170, borderRadius: 12 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth },
  footerContent: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  footerSummary: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  footerError: { marginHorizontal: 0, paddingHorizontal: 0 },
  savedOffline: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  datePickerField: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 12,
  },
});
