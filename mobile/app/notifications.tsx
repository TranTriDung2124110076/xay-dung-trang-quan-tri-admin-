import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { apiClient } from '../src/api/client';
import { EmptyState, FintechCard, ScreenHeader } from '../src/components/AppUI';
import { useResponsiveLayout } from '../src/hooks/useResponsiveLayout';
import { useAppStore } from '../src/store/useAppStore';
import { useAppColors } from '../src/theme';
import { formatDate } from '../src/utils/format';

export default function NotificationsScreen() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { notifications, unreadNotificationCount, fetchNotifications, t } = useAppStore();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleReadAll = async () => {
    await apiClient.post('/notifications/read-all');
    await fetchNotifications();
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('notifications')}
        subtitle={`${unreadNotificationCount} thông báo chưa đọc`}
        rightAction={
          notifications.length > 0 ? (
            <TouchableOpacity
              onPress={handleReadAll}
              style={[styles.actionBtn, { backgroundColor: colors.primarySoft }]}
            >
              <MaterialCommunityIcons name="check-all" size={16} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.primary }]}>Đọc tất cả</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        {notifications.length === 0 ? (
          <EmptyState
            icon="bell-check-outline"
            title="Không có thông báo mới"
            message="Cảnh báo ngân sách, tiến độ mục tiêu tiết kiệm và đồng bộ sẽ xuất hiện tại đây."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {notifications.map((n) => (
              <FintechCard
                key={n.uuid || n.id}
                style={[
                  !n.is_read
                    ? { borderLeftWidth: 4, borderLeftColor: colors.primary }
                    : { opacity: 0.85 },
                ]}
                onPress={async () => {
                  if (!n.is_read) {
                    await apiClient.patch(`/notifications/${n.id}/read`);
                    await fetchNotifications();
                  }
                }}
              >
                <View style={styles.row}>
                  <View
                    style={[
                      styles.iconBox,
                      { backgroundColor: n.is_read ? colors.surfaceVariant : colors.primarySoft },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={n.is_read ? 'bell-outline' : 'bell-ring-outline'}
                      size={20}
                      color={n.is_read ? colors.subtext : colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: colors.text }]}>{n.title}</Text>
                    <Text style={[styles.msg, { color: colors.subtext }]}>{n.message}</Text>
                    <Text style={[styles.time, { color: colors.muted }]}>
                      {formatDate(n.created_at, true)}
                    </Text>
                  </View>
                  {!n.is_read ? <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} /> : null}
                </View>
              </FintechCard>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  actionText: { fontSize: 12, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 14, fontWeight: '700' },
  msg: { fontSize: 13, marginTop: 3, lineHeight: 19 },
  time: { fontSize: 11, marginTop: 6 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
});
