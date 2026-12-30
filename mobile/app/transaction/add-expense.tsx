import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, TextInput as RNTextInput, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';
import { appendImageToFormData } from '../../src/utils/upload';

const QUICK_AMOUNTS = [50000, 100000, 200000, 500000];

export default function AddExpenseScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding } = useResponsiveLayout();
  const { wallets, categories, createTransactionOrQueueOffline, t } = useAppStore();

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const [walletId, setWalletId] = useState<number>(wallets[0]?.id || 0);
  const [categoryId, setCategoryId] = useState<number>(expenseCategories[0]?.id || 0);

  useEffect(() => {
    if (!walletId && wallets.length > 0) {
      setWalletId(wallets[0].id);
    }
  }, [wallets, walletId]);

  useEffect(() => {
    if (!categoryId && expenseCategories.length > 0) {
      setCategoryId(expenseCategories[0].id);
    }
  }, [expenseCategories.length, categoryId]);
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 16).replace('T', ' '));
  const [receiptAsset, setReceiptAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedWallet = wallets.find((w) => w.id === walletId);

  const handlePickFromLibrary = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]) {
      setReceiptAsset(res.assets[0]);
    }
  };

  const handleTakePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setErrorMsg('Vui lòng cấp quyền máy ảnh để chụp hóa đơn.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!res.canceled && res.assets?.[0]) {
      setReceiptAsset(res.assets[0]);
    }
  };

  const handleSave = async () => {
    setErrorMsg('');
    if (!walletId || !categoryId) {
      setErrorMsg('Vui lòng chọn ví thanh toán và danh mục chi tiêu.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setErrorMsg('Số tiền chi tiêu phải lớn hơn 0.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        wallet_id: walletId,
        category_id: categoryId,
        type: 'expense',
        amount: Number(amount),
        transaction_date: txDate,
        title: title.trim() || null,
        note: note.trim() || null,
      };

      if (receiptAsset) {
        const formData = new FormData();
        Object.entries(payload).forEach(([k, v]) => {
          if (v !== null && v !== undefined) formData.append(k, String(v));
        });
        await appendImageToFormData(formData, 'receipt', receiptAsset, 'hoa_don.jpg');
        await createTransactionOrQueueOffline(payload, true, formData);
      } else {
        await createTransactionOrQueueOffline(payload, false);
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
      <ScreenHeader title={t('addExpense')} subtitle="Tự động trừ số dư ví & cập nhật ngân sách tháng" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: 680 },
        ]}
      >
        {/* Big Amount Input Hero */}
        <FintechCard style={[styles.amountCard, { borderColor: `${colors.expense}35` }]}>
          <Text style={[styles.amountCaption, { color: colors.subtext }]}>Số tiền chi tiêu</Text>
          <View style={styles.amountInputRow}>
            <Text style={[styles.amountSign, { color: colors.expense }]}>-</Text>
            <RNTextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              style={[styles.amountBigInput, { color: colors.expense }]}
            />
            <View style={[styles.currencyTag, { backgroundColor: colors.expenseSurface }]}>
              <Text style={[styles.currencyTagText, { color: colors.expense }]}>
                {selectedWallet?.currency?.code || 'VND'}
              </Text>
            </View>
          </View>

          <View style={styles.presetRow}>
            {QUICK_AMOUNTS.map((val) => (
              <TouchableOpacity
                key={val}
                onPress={() => setAmount(String(val))}
                style={[styles.presetPill, { backgroundColor: colors.surfaceVariant }]}
              >
                <Text style={[styles.presetText, { color: colors.text }]}>
                  {val >= 1000 ? `${val / 1000}k` : val}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </FintechCard>

        {/* Wallet Selector */}
        <Text style={[styles.sectionLabel, { color: colors.subtext }]}>VÍ THANH TOÁN</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.walletRow}>
          {wallets.map((w) => {
            const active = walletId === w.id;
            return (
              <TouchableOpacity
                key={w.id}
                onPress={() => setWalletId(w.id)}
                style={[
                  styles.walletOption,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <View style={[styles.walletDot, { backgroundColor: w.color || colors.primary }]} />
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

        {/* Category Icon Grid */}
        <Text style={[styles.sectionLabel, { color: colors.subtext, marginTop: 18 }]}>DANH MỤC CHI TIÊU</Text>
        <FintechCard style={{ padding: 14 }}>
          <View style={styles.catGrid}>
            {expenseCategories.map((c) => {
              const active = categoryId === c.id;
              const accent = c.color || colors.expense;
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
                      name={(c.icon || 'tag-outline') as any}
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

        {/* Details & Receipt */}
        <Text style={[styles.sectionLabel, { color: colors.subtext, marginTop: 18 }]}>THÔNG TIN CHI TIẾT & HÓA ĐƠN</Text>
        <FintechCard style={{ gap: 12 }}>
          <TextInput
            mode="outlined"
            label="Tiêu đề khoản chi (VD: Cà phê học nhóm)"
            value={title}
            onChangeText={setTitle}
            outlineStyle={{ borderRadius: 12 }}
          />
          <TextInput
            mode="outlined"
            label="Ngày giờ giao dịch (YYYY-MM-DD HH:mm)"
            value={txDate}
            onChangeText={setTxDate}
            outlineStyle={{ borderRadius: 12 }}
            left={<TextInput.Icon icon="calendar-clock" />}
          />
          <TextInput
            mode="outlined"
            label="Ghi chú"
            value={note}
            onChangeText={setNote}
            multiline
            outlineStyle={{ borderRadius: 12 }}
          />

          <View style={styles.receiptActions}>
            <TouchableOpacity
              onPress={handleTakePhoto}
              style={[styles.receiptBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
            >
              <MaterialCommunityIcons name="camera-outline" size={18} color={colors.primary} />
              <Text style={[styles.receiptBtnText, { color: colors.text }]}>Chụp hóa đơn</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handlePickFromLibrary}
              style={[styles.receiptBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
            >
              <MaterialCommunityIcons name="image-outline" size={18} color={colors.primary} />
              <Text style={[styles.receiptBtnText, { color: colors.text }]}>Chọn từ thư viện</Text>
            </TouchableOpacity>
          </View>

          {receiptAsset ? (
            <View style={{ position: 'relative' }}>
              <Image source={{ uri: receiptAsset.uri }} style={styles.previewImg} />
              <TouchableOpacity
                onPress={() => setReceiptAsset(null)}
                style={styles.removeImgBtn}
              >
                <MaterialCommunityIcons name="close" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : null}

          {errorMsg ? <HelperText type="error" visible>{errorMsg}</HelperText> : null}

          <Button
            mode="contained"
            buttonColor={colors.expense}
            textColor="#FFFFFF"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            contentStyle={{ height: 50 }}
            style={{ borderRadius: 14, marginTop: 4 }}
          >
            Lưu khoản chi
          </Button>
        </FintechCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingBottom: 40 },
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
  presetPill: { flex: 1, paddingVertical: 7, borderRadius: 10, alignItems: 'center' },
  presetText: { fontSize: 12.5, fontWeight: '700' },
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
    width: '23%',
    minWidth: 74,
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 6,
  },
  catIconCircle: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  catTileLabel: { fontSize: 11.5, textAlign: 'center' },
  receiptActions: { flexDirection: 'row', gap: 10 },
  receiptBtn: {
    flex: 1,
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
  previewImg: { width: '100%', height: 180, borderRadius: 12 },
  removeImgBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15,23,42,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
