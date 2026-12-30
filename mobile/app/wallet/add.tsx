import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';

const WALLET_TYPES = [
  { key: 'cash', label: 'Ví tiền mặt' },
  { key: 'bank', label: 'Ví ngân hàng' },
  { key: 'e_wallet', label: 'Ví điện tử' },
  { key: 'savings', label: 'Ví tiết kiệm' },
  { key: 'other', label: 'Ví khác' },
];

const COLORS = [
  { hex: '#1565C0', label: 'Xanh dương' },
  { hex: '#2E7D32', label: 'Xanh lá' },
  { hex: '#D81B60', label: 'Hồng đậm' },
  { hex: '#6A1B9A', label: 'Tím' },
  { hex: '#EF6C00', label: 'Cam' },
  { hex: '#00838F', label: 'Xanh ngọc' },
];

export default function AddWalletScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const { currencies, refreshAllData, t } = useAppStore();
  const currencyCodes =
    currencies.length > 0 ? currencies.map((c) => c.code) : ['VND', 'USD', 'EUR', 'JPY', 'KRW'];

  const [name, setName] = useState('');
  const [type, setType] = useState('cash');
  const [currencyCode, setCurrencyCode] = useState('VND');
  const [initialBalance, setInitialBalance] = useState('0');
  const [color, setColor] = useState('#1565C0');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async () => {
    setErrorMsg('');
    if (!name.trim()) {
      setErrorMsg('Vui lòng nhập tên ví tiền.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.post('/wallets', {
        name: name.trim(),
        type,
        currency_code: currencyCode,
        initial_balance: Number(initialBalance || 0),
        color,
        note: note.trim() || null,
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
      <ScreenHeader title={t('addWallet')} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, width: '100%', maxWidth: 680, alignSelf: 'center' },
        ]}
      >
        <Card style={styles.card}>
          <Card.Content style={{ gap: 12 }}>
            <TextInput
              mode="outlined"
              label="Tên ví tiền * (VD: Vietcombank, MoMo, Tiền mặt)"
              value={name}
              onChangeText={setName}
            />

            <Text variant="labelLarge">Loại ví:</Text>
            <View style={styles.chipRow}>
              {WALLET_TYPES.map((wt) => (
                <Chip key={wt.key} selected={type === wt.key} onPress={() => setType(wt.key)}>
                  {wt.label}
                </Chip>
              ))}
            </View>
            {type === 'bank' && currencyCode === 'VND' ? (
              <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 12 }}>
                Ví ngân hàng VND dùng mức lãi ước tính mặc định 4%/năm. Bạn có thể chỉnh mức này trong chi tiết ví.
              </Text>
            ) : null}

            <Text variant="labelLarge">Loại tiền tệ của ví (đồng bộ từ MySQL):</Text>
            <View style={styles.chipRow}>
              {currencyCodes.map((code) => (
                <Chip
                  key={code}
                  selected={currencyCode === code}
                  onPress={() => setCurrencyCode(code)}
                >
                  {code}
                </Chip>
              ))}
            </View>

            <TextInput
              mode="outlined"
              label="Số dư ban đầu"
              value={initialBalance}
              onChangeText={setInitialBalance}
              keyboardType="numeric"
            />

            <Text variant="labelLarge">Màu sắc đại diện:</Text>
            <View style={styles.chipRow}>
              {COLORS.map((item) => (
                <Chip
                  key={item.hex}
                  selected={color === item.hex}
                  style={{ backgroundColor: item.hex }}
                  textStyle={{ color: '#FFFFFF' }}
                  onPress={() => setColor(item.hex)}
                >
                  {item.label}
                </Chip>
              ))}
            </View>

            <TextInput mode="outlined" label="Ghi chú" value={note} onChangeText={setNote} />

            {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}

            <Button mode="contained" onPress={handleSave} loading={saving}>
              {t('save')}
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingVertical: 16 },
  card: { borderRadius: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});