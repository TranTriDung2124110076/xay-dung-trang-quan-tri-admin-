import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, HelperText, TextInput, useTheme } from 'react-native-paper';
import { apiClient, extractApiError } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';

export default function CreateSavingsGoalScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const { fetchSavingsGoals, t } = useAppStore();

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('2027-06-30');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCreate = async () => {
    setErrorMsg('');
    if (!name.trim() || Number(targetAmount) <= 0) {
      setErrorMsg('Vui lòng nhập tên mục tiêu và số tiền đích lớn hơn 0.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.post('/savings-goals', {
        name: name.trim(),
        target_amount: Number(targetAmount),
        deadline_date: deadlineDate,
        note: note.trim() || null,
      });
      await fetchSavingsGoals();
      router.back();
    } catch (err: any) {
      setErrorMsg(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('createSavingsGoal')} />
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
              label="Tên mục tiêu tiết kiệm * (VD: Mua Laptop, Quỹ dự phòng)"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              mode="outlined"
              label="Số tiền mục tiêu *"
              value={targetAmount}
              onChangeText={setTargetAmount}
              keyboardType="numeric"
            />
            <TextInput
              mode="outlined"
              label="Thời hạn hoàn thành (YYYY-MM-DD) *"
              value={deadlineDate}
              onChangeText={setDeadlineDate}
            />
            <TextInput mode="outlined" label="Ghi chú" value={note} onChangeText={setNote} />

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
  content: { padding: 16 },
  card: { borderRadius: 14 },
});