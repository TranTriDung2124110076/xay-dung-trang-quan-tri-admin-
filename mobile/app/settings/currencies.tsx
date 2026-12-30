import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { apiClient } from '../../src/api/client';
import { FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';

export default function CurrenciesScreen() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { currencies, user, fetchCurrenciesAndRates, hydrateApp, refreshAllData, t } = useAppStore();
  const [savingCode, setSavingCode] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchCurrenciesAndRates();
  }, []);

  const handleSetPrimary = async (code: string) => {
    setSavingCode(code);
    setMsg('');
    try {
      await apiClient.put('/profile', { primary_currency_code: code });
      await hydrateApp();
      await refreshAllData();
      setMsg(`Đã chuyển tiền tệ chính sang ${code} và quy đổi lại tổng tài sản.`);
    } finally {
      setSavingCode(null);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('currencyManagement')}
        subtitle="Đồng bộ danh sách tiền tệ từ MySQL & chọn đơn vị quy đổi chính"
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        <FintechCard style={{ backgroundColor: colors.primarySoft, borderColor: `${colors.primary}30` }}>
          <Text style={{ color: colors.primary, fontSize: 13, lineHeight: 19, fontWeight: '600' }}>
            Chọn tiền tệ chính để quy đổi tổng tài sản. Khi đổi tiền tệ chính, tỷ giá lịch sử của các giao dịch cũ vẫn giữ nguyên.
          </Text>
        </FintechCard>

        {msg ? (
          <Text style={{ color: colors.income, fontWeight: '700', fontSize: 13 }}>{msg}</Text>
        ) : null}

        <View style={{ gap: 10 }}>
          {currencies.map((c) => {
            const isPrimary = user?.primary_currency?.code === c.code;
            return (
              <FintechCard key={c.code}>
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                    <View
                      style={[
                        styles.symbolBox,
                        { backgroundColor: isPrimary ? colors.primarySoft : colors.surfaceVariant },
                      ]}
                    >
                      <Text
                        style={{
                          fontWeight: '800',
                          fontSize: 16,
                          color: isPrimary ? colors.primary : colors.text,
                        }}
                      >
                        {c.symbol}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700', fontSize: 15, color: colors.text }}>
                        {c.code} — {c.name}
                      </Text>
                      <Text style={{ color: colors.subtext, fontSize: 12, marginTop: 2 }}>
                        Số chữ số thập phân: {c.decimal_places}
                      </Text>
                    </View>
                  </View>

                  {isPrimary ? (
                    <View style={[styles.primaryBadge, { backgroundColor: colors.incomeSurface }]}>
                      <MaterialCommunityIcons name="check-circle" size={15} color={colors.income} />
                      <Text style={{ color: colors.income, fontWeight: '700', fontSize: 12 }}>
                        Tiền tệ chính
                      </Text>
                    </View>
                  ) : (
                    <Button
                      mode="outlined"
                      compact
                      textColor={colors.primary}
                      style={{ borderColor: colors.border, borderRadius: 10 }}
                      loading={savingCode === c.code}
                      onPress={() => handleSetPrimary(c.code)}
                    >
                      Đặt làm chính
                    </Button>
                  )}
                </View>
              </FintechCard>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  symbolBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
});
