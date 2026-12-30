import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Text, useTheme } from 'react-native-paper';
import { EmptyState, FintechCard, ScreenHeader } from '../../src/components/AppUI';
import {
  clearSyncedQueueItems,
  getLocalSqliteStats,
  getSyncQueueItems,
} from '../../src/database/sqlite';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import {
  createSimulatedOfflineTransaction,
  executeTwoWaySync,
} from '../../src/services/syncEngine';
import { useAppStore } from '../../src/store/useAppStore';
import { useAppColors } from '../../src/theme';
import { formatDate } from '../../src/utils/format';

export default function SyncStatusScreen() {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const {
    isOffline,
    syncStatus,
    lastSyncAt,
    syncQueue,
    serverConflicts,
    wallets,
    categories,
    resolveSyncConflict,
    refreshAllData,
    t,
  } = useAppStore();

  const [sqliteStats, setSqliteStats] = useState({
    walletsCount: 0,
    categoriesCount: 0,
    transactionsCount: 0,
    pendingQueueCount: 0,
    failedQueueCount: 0,
    conflictQueueCount: 0,
  });
  const [bannerMsg, setBannerMsg] = useState('');
  const [syncingNow, setSyncingNow] = useState(false);

  const refreshStats = async () => {
    const [st, queue] = await Promise.all([getLocalSqliteStats(), getSyncQueueItems()]);
    setSqliteStats(st);
    useAppStore.setState({ syncQueue: queue });
  };

  useEffect(() => {
    refreshStats();
  }, [syncStatus, wallets.length, categories.length]);

  const handleManualSync = async () => {
    setBannerMsg('');
    setSyncingNow(true);
    try {
      await executeTwoWaySync(true);
      await refreshAllData();
      await refreshStats();
      setBannerMsg('Đã đồng bộ 2 chiều (Push & Pull) thành công với máy chủ MySQL.');
    } finally {
      setSyncingNow(false);
    }
  };

  const handleSimulateOfflineTx = async () => {
    const firstWallet = wallets[0];
    const expenseCat = categories.find((c) => c.type === 'expense') || categories[0];
    if (!firstWallet || !expenseCat) {
      setBannerMsg('Cần có ít nhất 1 ví và 1 danh mục để tạo giao dịch ngoại tuyến.');
      return;
    }

    const uuid = await createSimulatedOfflineTransaction({
      walletId: firstWallet.id,
      walletName: firstWallet.name,
      categoryId: expenseCat.id,
      categoryName: expenseCat.name,
      amount: 45000,
      title: 'Cà phê học bài (Tạo ngoại tuyến)',
    });

    await refreshStats();
    setBannerMsg(
      `Đã lưu giao dịch ngoại tuyến (UUID: ${uuid.slice(0, 8)}...) vào hàng đợi đồng bộ. Nhấn "Đồng bộ ngay" để đẩy lên MySQL.`
    );
  };

  const handleClearSynced = async () => {
    await clearSyncedQueueItems();
    await refreshStats();
    setBannerMsg('Đã dọn dẹp các mục đã đồng bộ thành công khỏi hàng đợi.');
  };

  const storageLabel =
    Platform.OS === 'web'
      ? 'Bộ nhớ đệm Trình duyệt (LocalStorage) ↔ MySQL'
      : 'Cơ sở dữ liệu Expo SQLite cục bộ ↔ MySQL';

  const statusColor =
    syncStatus === 'conflict' || syncStatus === 'failed'
      ? colors.expense
      : syncStatus === 'syncing' || syncingNow
      ? colors.warning
      : colors.income;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('syncStatus')}
        subtitle={storageLabel}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth + horizontalPadding * 2 },
        ]}
      >
        {/* Trạng thái đồng bộ & kết nối */}
        <FintechCard style={{ gap: 12 }}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View style={[styles.iconBox, { backgroundColor: isOffline ? colors.warningSurface : colors.incomeSurface }]}>
                <MaterialCommunityIcons
                  name={isOffline ? 'cloud-off-outline' : 'cloud-check-outline'}
                  size={22}
                  color={isOffline ? colors.warning : colors.income}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Trạng thái Đồng bộ & Kết nối</Text>
                <Text style={[styles.cardSub, { color: colors.subtext }]}>
                  Lần gần nhất: {lastSyncAt ? formatDate(lastSyncAt, true) : 'Chưa đồng bộ'}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: isOffline ? colors.warningSurface : colors.incomeSurface },
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  { color: isOffline ? colors.warning : colors.income },
                ]}
              >
                {isOffline ? 'Ngoại tuyến' : 'Trực tuyến'}
              </Text>
            </View>
          </View>

          <View style={[styles.infoRow, { backgroundColor: colors.surfaceVariant }]}>
            <Text style={{ color: colors.subtext, fontSize: 13 }}>Trạng thái đồng bộ:</Text>
            <Text style={{ color: statusColor, fontWeight: '700', fontSize: 13 }}>
              {syncStatus === 'syncing' || syncingNow
                ? 'Đang đồng bộ...'
                : syncStatus === 'conflict'
                ? 'Có xung đột dữ liệu cần giải quyết'
                : syncStatus === 'failed'
                ? 'Đồng bộ thất bại (Sẵn sàng thử lại)'
                : 'Đồng bộ thành công'}
            </Text>
          </View>

          {bannerMsg ? (
            <View style={[styles.bannerBox, { backgroundColor: colors.primarySoft, borderColor: `${colors.primary}40` }]}>
              <MaterialCommunityIcons name="information-outline" size={18} color={colors.primary} />
              <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600', flex: 1 }}>
                {bannerMsg}
              </Text>
            </View>
          ) : null}

          <View style={styles.btnRow}>
            <Button
              mode="contained"
              icon="sync"
              buttonColor={colors.primary}
              textColor="#FFFFFF"
              loading={syncStatus === 'syncing' || syncingNow}
              disabled={syncStatus === 'syncing' || syncingNow}
              onPress={handleManualSync}
              style={{ flex: 1, borderRadius: 12 }}
            >
              {t('syncNow')} (Push & Pull)
            </Button>

            <Button
              mode="outlined"
              icon="database-plus-outline"
              textColor={colors.text}
              style={{ flex: 1, borderRadius: 12, borderColor: colors.border }}
              onPress={handleSimulateOfflineTx}
            >
              Tạo thử giao dịch Ngoại tuyến
            </Button>
          </View>
        </FintechCard>

        {/* Thống kê dữ liệu cục bộ */}
        <FintechCard style={{ gap: 10 }}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Thống kê bộ nhớ cục bộ ({Platform.OS === 'web' ? 'Web Cache' : 'Expo SQLite'})
          </Text>

          <View style={styles.statsGrid}>
            <View style={[styles.statTile, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.statVal, { color: colors.primary }]}>{sqliteStats.walletsCount}</Text>
              <Text style={[styles.statLbl, { color: colors.subtext }]}>Ví cục bộ</Text>
            </View>
            <View style={[styles.statTile, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.statVal, { color: colors.transfer }]}>{sqliteStats.categoriesCount}</Text>
              <Text style={[styles.statLbl, { color: colors.subtext }]}>Danh mục</Text>
            </View>
            <View style={[styles.statTile, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.statVal, { color: colors.income }]}>{sqliteStats.transactionsCount}</Text>
              <Text style={[styles.statLbl, { color: colors.subtext }]}>Giao dịch</Text>
            </View>
            <View style={[styles.statTile, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={[styles.statVal, { color: colors.warning }]}>{sqliteStats.pendingQueueCount}</Text>
              <Text style={[styles.statLbl, { color: colors.subtext }]}>Chờ đẩy lên</Text>
            </View>
          </View>
        </FintechCard>

        {/* Giải quyết xung đột dữ liệu nếu có */}
        {serverConflicts.length > 0 ? (
          <View style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: colors.expense }]}>
              Xung đột phiên bản dữ liệu ({serverConflicts.length})
            </Text>
            {serverConflicts.map((cf: any) => (
              <FintechCard key={cf.id} style={{ borderColor: colors.expense, gap: 8 }}>
                <Text style={{ fontWeight: '700', color: colors.text }}>
                  Thực thể: {cf.entity_type} • UUID: {cf.entity_uuid}
                </Text>
                <Text style={{ color: colors.subtext, fontSize: 12 }}>
                  Phiên bản trên máy: v{cf.client_version} | Phiên bản trên Server: v{cf.server_version}
                </Text>
                <Divider />
                <Text style={{ color: colors.text, fontSize: 12 }}>
                  Bản trên máy: {JSON.stringify(cf.client_payload)}
                </Text>
                <Text style={{ color: colors.subtext, fontSize: 12 }}>
                  Bản trên Server: {JSON.stringify(cf.conflict_server_snapshot)}
                </Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                  <Button
                    mode="contained"
                    buttonColor={colors.primary}
                    style={{ flex: 1 }}
                    onPress={() => resolveSyncConflict(cf.id, 'keep_client')}
                  >
                    Giữ bản trên máy
                  </Button>
                  <Button
                    mode="outlined"
                    style={{ flex: 1 }}
                    onPress={() => resolveSyncConflict(cf.id, 'keep_server')}
                  >
                    Giữ bản Server
                  </Button>
                </View>
              </FintechCard>
            ))}
          </View>
        ) : null}

        {/* Danh sách hàng đợi đồng bộ */}
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Hàng đợi đồng bộ ({syncQueue.length})
          </Text>
          {syncQueue.some((i) => i.status === 'success') ? (
            <Button compact textColor={colors.primary} onPress={handleClearSynced}>
              Xóa mục đã xong
            </Button>
          ) : null}
        </View>

        {syncQueue.length === 0 ? (
          <EmptyState
            icon="cloud-check-outline"
            title="Hàng đợi đồng bộ đang trống"
            message="Mọi giao dịch của bạn đã được đồng bộ trực tiếp với cơ sở dữ liệu MySQL."
          />
        ) : (
          <View style={{ gap: 10 }}>
            {syncQueue.map((item) => {
              const badgeColor =
                item.status === 'success'
                  ? colors.income
                  : item.status === 'pending'
                  ? colors.warning
                  : colors.expense;
              const badgeBg =
                item.status === 'success'
                  ? colors.incomeSurface
                  : item.status === 'pending'
                  ? colors.warningSurface
                  : colors.expenseSurface;
              return (
                <FintechCard key={item.idempotency_key} style={{ gap: 6 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ fontWeight: '700', color: colors.text }}>
                      [{item.operation.toUpperCase()}] {item.entity_type}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                      <Text style={[styles.statusBadgeText, { color: badgeColor }]}>
                        {item.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={{ color: colors.subtext, fontSize: 12 }}>
                    UUID: {item.entity_uuid} • Tạo lúc: {formatDate(item.created_at, true)}
                  </Text>
                  {item.payload?.title ? (
                    <Text style={{ color: colors.text, fontSize: 13 }}>
                      {item.payload.title} — {Number(item.payload.amount || 0).toLocaleString('vi-VN')} ₫
                    </Text>
                  ) : null}
                  {item.error_message ? (
                    <Text style={{ color: colors.expense, fontSize: 12 }}>
                      Lỗi: {item.error_message}
                    </Text>
                  ) : null}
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
  content: { width: '100%', alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  iconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  statusBadgeText: { fontSize: 12, fontWeight: '700' },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  bannerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statTile: {
    flex: 1,
    minWidth: 120,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  statVal: { fontSize: 22, fontWeight: '800' },
  statLbl: { fontSize: 12, marginTop: 2, fontWeight: '600' },
});
