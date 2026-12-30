import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { apiClient } from '../api/client';
import {
  cacheCategoriesToSqlite,
  cacheTransactionsToSqlite,
  cacheWalletsToSqlite,
  enqueueOfflineOperation,
  getSyncQueueItems,
} from '../database/sqlite';
import { triggerImmediateLocalNotification } from './notificationService';
import { useAppStore } from '../store/useAppStore';
import { generateUuid } from '../utils/format';

let isSyncRunning = false;
let netInfoUnsubscribe: (() => void) | null = null;
let appStateSubscription: { remove: () => void } | null = null;
let webFocusHandler: (() => void) | null = null;
let webVisibilityHandler: (() => void) | null = null;
let webOnlineHandler: (() => void) | null = null;
let webOfflineHandler: (() => void) | null = null;
let livePollInterval: ReturnType<typeof setInterval> | null = null;
let lastSilentRefreshMs = 0;

async function silentLiveSyncFromMySQL(force = false): Promise<void> {
  const store = useAppStore.getState();
  if (!store.token || store.isOffline) {
    return;
  }
  const now = Date.now();
  if (!force && now - lastSilentRefreshMs < 4000) {
    return;
  }
  lastSilentRefreshMs = now;
  try {
    await store.refreshAllData();
  } catch {
    // Đã được xử lý bởi interceptor / offline cache
  }
}

/**
 * Khởi động bộ lắng nghe tự động đồng bộ ngoại tuyến & đồng bộ thời gian thực với MySQL.
 * Tự động kích hoạt khi:
 *  1. Kết nối Internet (Wi-Fi / 4G) vừa khôi phục trở lại.
 *  2. Ứng dụng chuyển sang trạng thái active hoặc tab trình duyệt được focus/hiện trở lại.
 *  3. Chu kỳ đồng bộ nền mỗi 20 giây khi tab đang mở để cập nhật thay đổi từ Admin (danh mục hệ thống, tỷ giá, khóa tài khoản).
 */
export function startOfflineSyncEngine(): void {
  stopOfflineSyncEngine();

  if (Platform.OS !== 'web') {
    netInfoUnsubscribe = NetInfo.addEventListener(async (state: NetInfoState) => {
      const isOnline = Boolean(state.isConnected && state.isInternetReachable !== false);
      const store = useAppStore.getState();

      if (!isOnline) {
        useAppStore.setState({ isOffline: true });
        return;
      }

      // Khi có Internet trở lại
      if (store.isOffline) {
        useAppStore.setState({ isOffline: false });
      }

      if (store.token && store.user?.settings?.auto_sync_enabled !== false) {
        await executeTwoWaySync(false);
      }
    });

    appStateSubscription = AppState.addEventListener('change', async (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        const net = await NetInfo.fetch();
        const isOnline = Boolean(net.isConnected && net.isInternetReachable !== false);
        const store = useAppStore.getState();

        if (isOnline && store.token && store.user?.settings?.auto_sync_enabled !== false) {
          await executeTwoWaySync(false);
          await silentLiveSyncFromMySQL();
        }
      }
    });
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
    webFocusHandler = () => {
      void silentLiveSyncFromMySQL();
    };
    webVisibilityHandler = () => {
      if (document.visibilityState === 'visible') {
        void silentLiveSyncFromMySQL();
      }
    };
    webOnlineHandler = () => {
      useAppStore.setState({ isOffline: false });
      void executeTwoWaySync(false).then(() => silentLiveSyncFromMySQL(true));
    };
    webOfflineHandler = () => {
      useAppStore.setState({ isOffline: true });
    };

    window.addEventListener('focus', webFocusHandler);
    document.addEventListener('visibilitychange', webVisibilityHandler);
    window.addEventListener('online', webOnlineHandler);
    window.addEventListener('offline', webOfflineHandler);
  }

  livePollInterval = setInterval(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      return;
    }
    const store = useAppStore.getState();
    if (store.token && !store.isOffline) {
      void silentLiveSyncFromMySQL();
    }
  }, 20000);
}

export function stopOfflineSyncEngine(): void {
  if (netInfoUnsubscribe) {
    netInfoUnsubscribe();
    netInfoUnsubscribe = null;
  }
  if (appStateSubscription) {
    appStateSubscription.remove();
    appStateSubscription = null;
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (webFocusHandler) {
      window.removeEventListener('focus', webFocusHandler);
      webFocusHandler = null;
    }
    if (webVisibilityHandler) {
      document.removeEventListener('visibilitychange', webVisibilityHandler);
      webVisibilityHandler = null;
    }
    if (webOnlineHandler) {
      window.removeEventListener('online', webOnlineHandler);
      webOnlineHandler = null;
    }
    if (webOfflineHandler) {
      window.removeEventListener('offline', webOfflineHandler);
      webOfflineHandler = null;
    }
  }
  if (livePollInterval) {
    clearInterval(livePollInterval);
    livePollInterval = null;
  }
}

/**
 * Thực thi đồng bộ 2 chiều (Push hàng đợi SQLite lên Server + Pull thay đổi từ Server về SQLite)
 * có khóa Mutex chống chạy trùng và hỗ trợ thông báo trạng thái.
 */
export async function executeTwoWaySync(notifyOnSuccess = false): Promise<void> {
  if (isSyncRunning) {
    return;
  }

  const store = useAppStore.getState();
  if (!store.token) {
    return;
  }

  isSyncRunning = true;
  try {
    const queueBefore = await getSyncQueueItems();
    const hadPending = queueBefore.some((i) => i.status === 'pending' || i.status === 'failed');

    // Bước 1: Push các thao tác ngoại tuyến trong sync_queue lên Server
    await store.runOfflineSync();

    // Bước 2: Pull dữ liệu mới nhất từ Server về lưu vào SQLite cục bộ
    const pullRes = await apiClient.get('/sync/pull', {
      params: store.lastSyncAt ? { since: store.lastSyncAt } : {},
    });

    const pullData = pullRes.data?.data;
    if (pullData) {
      if (Array.isArray(pullData.wallets) && pullData.wallets.length > 0) {
        await cacheWalletsToSqlite(pullData.wallets);
      }
      if (Array.isArray(pullData.categories) && pullData.categories.length > 0) {
        await cacheCategoriesToSqlite(pullData.categories);
      }
      if (Array.isArray(pullData.transactions) && pullData.transactions.length > 0) {
        await cacheTransactionsToSqlite(pullData.transactions);
      }
    }

    if ((hadPending || notifyOnSuccess) && useAppStore.getState().syncStatus === 'success') {
      await triggerImmediateLocalNotification(
        'Đồng bộ dữ liệu hoàn tất',
        'Toàn bộ giao dịch ngoại tuyến đã được đồng bộ an toàn lên hệ thống MySQL.'
      );
    }
  } catch {
    // Đã được ghi nhận trạng thái failed trong useAppStore.runOfflineSync
  } finally {
    isSyncRunning = false;
  }
}

/**
 * Hàm hỗ trợ tạo nhanh một giao dịch vào SQLite ngoại tuyến (sync_queue)
 * giúp sinh viên dễ dàng biểu diễn tính năng Offline Sync & Idempotency khi bảo vệ đồ án.
 */
export async function createSimulatedOfflineTransaction(params: {
  walletId: number;
  walletName: string;
  categoryId: number;
  categoryName: string;
  amount: number;
  title: string;
}): Promise<string> {
  const entityUuid = generateUuid();
  const idempotencyKey = generateUuid();

  await enqueueOfflineOperation({
    idempotency_key: idempotencyKey,
    entity_type: 'transaction',
    entity_uuid: entityUuid,
    operation: 'create',
    client_version: 1,
    payload: {
      wallet_id: params.walletId,
      wallet_name: params.walletName,
      category_id: params.categoryId,
      category_name: params.categoryName,
      type: 'expense',
      amount: params.amount,
      transaction_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
      title: params.title,
      note: 'Giao dịch được tạo ngoại tuyến trong Expo SQLite',
      created_offline: true,
    },
    status: 'pending',
    retry_count: 0,
    created_at: new Date().toISOString(),
  });

  const updatedQueue = await getSyncQueueItems();
  useAppStore.setState({ syncQueue: updatedQueue });

  return entityUuid;
}