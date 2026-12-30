import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';

export default function ExchangeRatesScreen() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { currencies, exchangeRates, fetchCurrenciesAndRates, refreshAllData, t } = useAppStore();

  const [fromId, setFromId] = useState<number>(2); // USD
  const [toId, setToId] = useState<number>(1); // VND
  const [rateVal, setRateVal] = useState('25400');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetchCurrenciesAndRates();
  }, []);

  // Tự động điền tỷ giá hiện hành từ MySQL khi người dùng chọn cặp tiền tệ
  useEffect(() => {
    const match = exchangeRates.find(
      (r) => r.from_currency_id === fromId && r.to_currency_id === toId
    );
    if (match) {
      setRateVal(String(Number(match.rate)));
    }
  }, [fromId, toId, exchangeRates]);

  const handleUpdateRate = async () => {
    setErr('');
    setMsg('');
    if (fromId === toId) {
      setErr('Vui lòng chọn 2 loại tiền tệ khác nhau.');
      return;
    }
    if (!rateVal || Number(rateVal) <= 0) {
      setErr('Tỷ giá quy đổi phải lớn hơn 0.');
      return;
    }
    setSaving(true);
    try {
      const res = await apiClient.post('/exchange-rates', {
        from_currency_id: fromId,
        to_currency_id: toId,
        rate: Number(rateVal),
      });
      setMsg(res.data.message || 'Đã cập nhật tỷ giá mới lên MySQL thành công.');
      await refreshAllData();
    } catch (e: any) {
      setErr(extractApiError(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('exchangeRateManagement')}
        subtitle="Đồng bộ 2 chiều với bảng tỷ giá hệ thống trên MySQL"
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
            Cập nhật tỷ giá quy đổi mới
          </Text>
          <Text style={{ color: colors.subtext, fontSize: 12, lineHeight: 18 }}>
            Lưu ý: Cập nhật tỷ giá chỉ áp dụng cho giao dịch mới và tổng tài sản hiện tại, không làm thay đổi lịch sử giao dịch cũ.
          </Text>

          <Text style={[styles.fieldLabel, { color: colors.subtext }]}>Từ tiền tệ (1 đơn vị):</Text>
          <View style={styles.pillRow}>
            {currencies.map((c) => {
              const active = fromId === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setFromId(c.id)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.surfaceVariant,
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '700', fontSize: 13 }}>
                    {c.code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.fieldLabel, { color: colors.subtext }]}>Sang tiền tệ:</Text>
          <View style={styles.pillRow}>
            {currencies.map((c) => {
              const active = toId === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setToId(c.id)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.surfaceVariant,
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '700', fontSize: 13 }}>
                    {c.code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            mode="outlined"
            label="Tỷ giá quy đổi *"
            value={rateVal}
            onChangeText={setRateVal}
            keyboardType="numeric"
          />

          {err ? <HelperText type="error">{err}</HelperText> : null}
          {msg ? (
            <Text style={{ color: colors.income, fontWeight: '700', fontSize: 13 }}>{msg}</Text>
          ) : null}

          <Button
            mode="contained"
            buttonColor={colors.primary}
            textColor="#FFFFFF"
            style={{ borderRadius: 12 }}
            onPress={handleUpdateRate}
            loading={saving}
          >
            Lưu tỷ giá mới lên MySQL
          </Button>
        </FintechCard>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Bảng tỷ giá đang áp dụng ({exchangeRates.length})
        </Text>

        <View style={{ gap: 8 }}>
          {exchangeRates.map((r) => (
            <FintechCard key={r.id} style={{ paddingVertical: 12 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '700', color: colors.text, fontSize: 14 }}>
                  1 {r.from_currency?.code} → {r.to_currency?.code}
                </Text>
                <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 14 }}>
                  {Number(r.rate).toLocaleString('vi-VN', { maximumFractionDigits: 6 })}{' '}
                  {r.to_currency?.symbol}
                </Text>
              </View>
            </FintechCard>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  fieldLabel: { fontSize: 12, fontWeight: '700' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
