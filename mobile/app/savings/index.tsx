import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { EmptyState, FintechCard, ScreenHeader } from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';

export default function SavingsGoalsListScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { savingsGoals, fetchSavingsGoals, user, t } = useAppStore();

  useEffect(() => {
    fetchSavingsGoals();
  }, []);

  const totalSaved = savingsGoals.reduce((sum, g) => sum + Number(g.current_amount || 0), 0);
  const totalTarget = savingsGoals.reduce((sum, g) => sum + Number(g.target_amount || 0), 0);
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('savingsGoals')}
        subtitle="Lập kế hoạch tích lũy và theo dõi tiến độ mục tiêu"
        rightAction={
          <TouchableOpacity
            onPress={() => router.push('/savings/create')}
            style={[styles.addBtn, { backgroundColor: colors.income }]}
          >
            <MaterialCommunityIcons name="plus" size={17} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Tạo mục tiêu</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        {savingsGoals.length > 0 ? (
          <LinearGradient colors={['#064E3B', '#059669']} style={styles.heroCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.heroLabel}>Tổng quỹ tiết kiệm đã tích lũy</Text>
                <Text style={styles.heroValue}>
                  {formatCurrency(totalSaved, user?.primary_currency)}
                </Text>
                <Text style={styles.heroSub}>
                  Mục tiêu tổng: {formatCurrency(totalTarget, user?.primary_currency)} ({overallPct}%)
                </Text>
              </View>
              <View style={styles.heroIconWrap}>
                <MaterialCommunityIcons name="piggy-bank-outline" size={28} color="#FFFFFF" />
              </View>
            </View>
          </LinearGradient>
        ) : null}

        {savingsGoals.length === 0 ? (
          <EmptyState
            icon="piggy-bank-outline"
            title="Chưa có mục tiêu tiết kiệm"
            message="Tạo mục tiêu mua laptop, quỹ dự phòng hoặc du lịch và ghi nhận từng lần đóng góp."
            actionLabel={t('createSavingsGoal')}
            onAction={() => router.push('/savings/create')}
          />
        ) : (
          <View style={{ gap: 12 }}>
            {savingsGoals.map((g) => {
              const isCompleted = g.status === 'completed';
              const accent = g.color || colors.income;
              return (
                <FintechCard key={g.uuid || g.id} onPress={() => router.push(`/savings/${g.id}`)}>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                      <View style={[styles.goalIconBox, { backgroundColor: `${accent}1A` }]}>
                        <MaterialCommunityIcons name={(g.icon || 'piggy-bank-outline') as any} size={22} color={accent} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.goalTitle, { color: colors.text }]} numberOfLines={1}>
                          {g.name}
                        </Text>
                        <Text style={[styles.goalSub, { color: colors.subtext }]}>
                          Hạn chót: {g.deadline_date}
                        </Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        { backgroundColor: isCompleted ? colors.incomeSurface : colors.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          { color: isCompleted ? colors.income : colors.primary },
                        ]}
                      >
                        {isCompleted ? 'Hoàn thành' : `${g.progress_percent}%`}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.track, { backgroundColor: colors.surfaceVariant }]}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${Math.min(g.progress_percent, 100)}%`, backgroundColor: accent },
                      ]}
                    />
                  </View>

                  <View style={styles.rowBetween}>
                    <Text style={[styles.meta, { color: colors.subtext }]}>
                      Đã tích lũy:{' '}
                      <Text style={{ color: colors.text, fontWeight: '700' }}>
                        {formatCurrency(g.current_amount, g.currency)}
                      </Text>
                    </Text>
                    <Text style={[styles.meta, { color: colors.subtext }]}>
                      Đích:{' '}
                      <Text style={{ color: colors.text, fontWeight: '700' }}>
                        {formatCurrency(g.target_amount, g.currency)}
                      </Text>
                    </Text>
                  </View>
                </FintechCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingBottom: 40 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 11 },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  heroCard: { borderRadius: 20, padding: 20, marginBottom: 16, ...PremiumTokens.shadow.floating },
  heroLabel: { color: 'rgba(236,253,245,0.85)', fontSize: 12.5, fontWeight: '600' },
  heroValue: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', marginTop: 4, fontVariant: ['tabular-nums'] },
  heroSub: { color: 'rgba(236,253,245,0.8)', fontSize: 12, marginTop: 4 },
  heroIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  goalIconBox: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  goalTitle: { fontSize: 15, fontWeight: '800' },
  goalSub: { fontSize: 12, marginTop: 2 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusPillText: { fontSize: 12, fontWeight: '800' },
  track: { height: 10, borderRadius: 5, marginVertical: 12, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  meta: { fontSize: 12.5, fontVariant: ['tabular-nums'] },
});
