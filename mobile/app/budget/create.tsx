import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';

export default function CreateBudgetScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const { categories, fetchBudgets, t } = useAppStore();

  const expenseCats = categories.filter((c) => c.type === 'expense');
  const now = new Date();

  const [name, setName] = useState(`Ngân sách Tháng ${now.getMonth() + 1}/${now.getFullYear()}`);
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [totalLimit, setTotalLimit] = useState('4500000');
  const [warningThreshold, setWarningThreshold] = useState('80');
  const [selectedCatId, setSelectedCatId] = useState<number>(expenseCats[0]?.id || 0);
  const [catLimit, setCatLimit] = useState('2000000');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!selectedCatId && expenseCats.length > 0) {
      setSelectedCatId(expenseCats[0].id);
    }
  }, [expenseCats.length, selectedCatId]);

  const handleCreate = async () => {
    setErrorMsg('');
    if (!name.trim() || Number(totalLimit) <= 0) {
      setErrorMsg('Vui lòng nhập tên ngân sách và tổng hạn mức lớn hơn 0.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.post('/budgets', {
        name: name.trim(),
        month: Number(month),
        year: Number(year),
        total_limit: Number(totalLimit),
        warning_threshold: Number(warningThreshold || 80),
        categories:
          selectedCatId && Number(catLimit) > 0
            ? [{ category_id: selectedCatId, limit_amount: Number(catLimit) }]
            : [],
      });
      await fetchBudgets();
      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('createBudget')} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, width: '100%', maxWidth: 680, alignSelf: 'center' },
        ]}
      >
        <Card style={styles.card}>
          <Card.Content style={{ gap: 12 }}>
            <TextInput mode="outlined" label="Tên ngân sách *" value={name} onChangeText={setName} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                mode="outlined"
                label="Tháng (1-12)"
                value={month}
                onChangeText={setMonth}
                keyboardType="numeric"
                style={{ flex: 1 }}
              />
              <TextInput
                mode="outlined"
                label="Năm"
                value={year}
                onChangeText={setYear}
                keyboardType="numeric"
                style={{ flex: 1 }}
              />
            </View>
            <TextInput
              mode="outlined"
              label="Tổng hạn mức chi tiêu trong tháng *"
              value={totalLimit}
              onChangeText={setTotalLimit}
              keyboardType="numeric"
            />
            <TextInput
              mode="outlined"
              label="Ngưỡng cảnh báo gần vượt (%)"
              value={warningThreshold}
              onChangeText={setWarningThreshold}
              keyboardType="numeric"
            />

            <Text variant="labelLarge">Phân bổ hạn mức cho danh mục trọng tâm:</Text>
            <View style={styles.chipRow}>
              {expenseCats.map((c) => (
                <Chip
                  key={c.id}
                  selected={selectedCatId === c.id}
                  onPress={() => setSelectedCatId(c.id)}
                >
                  {c.name}
                </Chip>
              ))}
            </View>
            <TextInput
              mode="outlined"
              label="Hạn mức riêng cho danh mục đã chọn"
              value={catLimit}
              onChangeText={setCatLimit}
              keyboardType="numeric"
            />

            {errorMsg ? <HelperText type="error">{errorMsg}</HelperText> : null}

            <Button mode="contained" onPress={handleCreate} loading={saving}>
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