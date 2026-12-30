import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';
import {
  apiClient,
  DEVICE_UUID_STORAGE_KEY,
  LOCALE_STORAGE_KEY,
  setApiAuthFailureHandler,
  setApiClientLocale,
  setApiClientToken,
  TOKEN_STORAGE_KEY,
} from '../api/client';
import {
  cacheCategoriesToSqlite,
  cacheTransactionsToSqlite,
  cacheWalletsToSqlite,
  enqueueOfflineOperation,
  getCachedCategoriesFromSqlite,
  getCachedTransactionsFromSqlite,
  getCachedWalletsFromSqlite,
  getSyncQueueItems,
  updateSyncQueueItemStatus,
} from '../database/sqlite';
import { translations } from '../i18n/translations';
import {
  AppNotification,
  Budget,
  Category,
  Currency,
  ExchangeRate,
  LanguageCode,
  RecurringTransaction,
  SavingsGoal,
  SyncQueueItem,
  ThemeMode,
  Transaction,
  User,
  Wallet,
  WalletTransfer,
} from '../types';
import { generateUuid } from '../utils/format';

interface AppState {
  // Auth & User
  user: User | null;
  token: string | null;
  deviceUuid: string;
  isHydrated: boolean;
  isLoading: boolean;
  authNotice: string | null;

  // Localization (Chế độ chọn ngôn ngữ vi / en) & Theme (Light / Dark / System)
  language: LanguageCode;
  themeMode: ThemeMode;

  // Offline & Sync Engine
  isOffline: boolean;
  syncStatus: 'idle' | 'syncing' | 'success' | 'failed' | 'conflict';
  lastSyncAt: string | null;
  syncQueue: SyncQueueItem[];
  serverConflicts: any[];

  // Financial Entities
  currencies: Currency[];
  exchangeRates: ExchangeRate[];
  wallets: Wallet[];
  netWorthSummary: {
    total_net_worth: string;
    primary_currency_code: string;
    primary_currency_symbol: string;
  };
  categories: Category[];
  transactions: Transaction[];
  transactionSummary: {
    total_income: string;
    total_expense: string;
    net_amount: string;
  };
  transfers: WalletTransfer[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  recurringTransactions: RecurringTransaction[];
  notifications: AppNotification[];
  unreadNotificationCount: number;
  overviewReport: any | null;

  // Helpers & Actions
  t: (key: string) => string;
  hydrateApp: () => Promise<void>;
  setLanguage: (lang: LanguageCode, syncServer?: boolean) => Promise<void>;
  setThemeMode: (mode: ThemeMode, syncServer?: boolean) => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (payload: Record<string, any>) => Promise<void>;
  logout: () => Promise<void>;
  forceSignOut: (reason?: string) => Promise<void>;
  clearAuthNotice: () => void;
  refreshAllData: () => Promise<void>;
  fetchWallets: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchTransactions: (params?: Record<string, any>) => Promise<void>;
  createTransactionOrQueueOffline: (payload: Record<string, any>, isMultipart?: boolean, formData?: FormData) => Promise<{ offline: boolean }>;
  fetchTransfers: () => Promise<void>;
  fetchBudgets: (params?: Record<string, any>) => Promise<void>;
  fetchSavingsGoals: () => Promise<void>;
  fetchRecurringTransactions: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  fetchCurrenciesAndRates: () => Promise<void>;
  fetchOverviewReport: (params?: Record<string, any>) => Promise<void>;
  runOfflineSync: () => Promise<void>;
  resolveSyncConflict: (syncLogId: number, resolution: 'keep_client' | 'keep_server') => Promise<void>;
}

async function saveSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      localStorage.setItem(key, value);
    } catch {}
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return await SecureStore.getItemAsync(key);
}

async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      localStorage.removeItem(key);
    } catch {}
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

function detectDeviceName(): string {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    const browser = ua.includes('Edg/')
      ? 'Edge'
      : ua.includes('Chrome/')
        ? 'Chrome'
        : ua.includes('Firefox/')
          ? 'Firefox'
          : ua.includes('Safari/')
            ? 'Safari'
            : 'Web Browser';
    const os = ua.includes('Windows')
      ? 'Windows'
      : ua.includes('Mac OS')
        ? 'macOS'
        : ua.includes('Linux')
          ? 'Linux'
          : ua.includes('Android')
            ? 'Android'
            : 'Web';
    return `${browser} on ${os}`;
  }
  return `${Platform.OS.toUpperCase()} Mobile Device`;
}

const EMPTY_USER_DATA = {
  wallets: [] as Wallet[],
  netWorthSummary: {
    total_net_worth: '0',
    primary_currency_code: 'VND',
    primary_currency_symbol: '₫',
  },
  categories: [] as Category[],
  transactions: [] as Transaction[],
  transactionSummary: {
    total_income: '0',
    total_expense: '0',
    net_amount: '0',
  },
  transfers: [] as WalletTransfer[],
  budgets: [] as Budget[],
  savingsGoals: [] as SavingsGoal[],
  recurringTransactions: [] as RecurringTransaction[],
  notifications: [] as AppNotification[],
  unreadNotificationCount: 0,
  overviewReport: null as any,
  lastSyncAt: null as string | null,
  serverConflicts: [] as any[],
  syncStatus: 'idle' as const,
};

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  token: null,
  deviceUuid: 'mobile-device-default',
  isHydrated: false,
  isLoading: false,
  authNotice: null,
  language: 'vi',
  themeMode: 'system',
  isOffline: false,
  syncStatus: 'idle',
  lastSyncAt: null,
  syncQueue: [],
  serverConflicts: [],
  currencies: [],
  exchangeRates: [],
  wallets: [],
  netWorthSummary: {
    total_net_worth: '0',
    primary_currency_code: 'VND',
    primary_currency_symbol: '₫',
  },
  categories: [],
  transactions: [],
  transactionSummary: {
    total_income: '0',
    total_expense: '0',
    net_amount: '0',
  },
  transfers: [],
  budgets: [],
  savingsGoals: [],
  recurringTransactions: [],
  notifications: [],
  unreadNotificationCount: 0,
  overviewReport: null,

  t: (key: string) => {
    const lang = get().language;
    return translations[lang]?.[key] || translations.vi[key] || key;
  },

  hydrateApp: async () => {
    try {
      let devUuid = await getSecureItem(DEVICE_UUID_STORAGE_KEY);
      if (!devUuid) {
        devUuid = generateUuid();
        await saveSecureItem(DEVICE_UUID_STORAGE_KEY, devUuid);
      }

      const savedLang = (await getSecureItem(LOCALE_STORAGE_KEY)) as LanguageCode | null;
      const lang: LanguageCode = savedLang === 'en' ? 'en' : 'vi';
      setApiClientLocale(lang);

      const savedToken = await getSecureItem(TOKEN_STORAGE_KEY);
      setApiClientToken(savedToken);

      const queueItems = await getSyncQueueItems();

      set({
        deviceUuid: devUuid,
        language: lang,
        token: savedToken,
        syncQueue: queueItems,
      });

      if (savedToken) {
        try {
          const res = await apiClient.get('/auth/me');
          const me: User = res.data.data;
          const userLang = me.settings?.language || lang;
          const userTheme = me.settings?.theme_mode || 'system';
          setApiClientLocale(userLang);
          set({
            user: me,
            language: userLang,
            themeMode: userTheme,
            isOffline: false,
          });
          await get().refreshAllData();
        } catch (err: any) {
          const status = err?.response?.status;
          const code = err?.response?.data?.code;
          if (status === 401 || (status === 403 && code === 'ACCOUNT_LOCKED')) {
            await deleteSecureItem(TOKEN_STORAGE_KEY);
            setApiClientToken(null);
            set({
              user: null,
              token: null,
              authNotice:
                status === 403
                  ? err?.response?.data?.message ||
                    'Tài khoản của bạn đã bị Quản trị viên tạm khóa.'
                  : null,
            });
          } else {
            // Đang ngoại tuyến: tải dữ liệu từ SQLite cục bộ
            const [cachedWallets, cachedCategories, cachedTxs] = await Promise.all([
              getCachedWalletsFromSqlite(),
              getCachedCategoriesFromSqlite(),
              getCachedTransactionsFromSqlite(),
            ]);
            set({
              isOffline: true,
              wallets: cachedWallets,
              categories: cachedCategories,
              transactions: cachedTxs,
            });
          }
        }
      }
    } finally {
      set({ isHydrated: true });
    }
  },

  setLanguage: async (lang: LanguageCode, syncServer = true) => {
    setApiClientLocale(lang);
    await saveSecureItem(LOCALE_STORAGE_KEY, lang);
    set({ language: lang });

    if (syncServer && get().token) {
      try {
        await apiClient.put('/settings', { language: lang });
        await get().fetchCategories();
        await get().fetchNotifications();
      } catch {}
    }
  },

  setThemeMode: async (mode: ThemeMode, syncServer = true) => {
    set({ themeMode: mode });
    if (syncServer && get().token) {
      try {
        await apiClient.put('/settings', { theme_mode: mode });
      } catch {}
    }
  },

  login: async (username: string, password: string) => {
    set({ isLoading: true });
    try {
      const res = await apiClient.post('/auth/login', {
        username,
        password,
        device_uuid: get().deviceUuid,
        device_name: detectDeviceName(),
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
      });
      const { user, token } = res.data.data;
      await saveSecureItem(TOKEN_STORAGE_KEY, token);
      setApiClientToken(token);

      const userLang: LanguageCode = user.settings?.language || get().language;
      const userTheme: ThemeMode = user.settings?.theme_mode || 'system';
      setApiClientLocale(userLang);

      set({
        user,
        token,
        language: userLang,
        themeMode: userTheme,
        isOffline: false,
        authNotice: null,
      });

      await get().refreshAllData();
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (payload: Record<string, any>) => {
    set({ isLoading: true });
    try {
      const res = await apiClient.post('/auth/register', {
        ...payload,
        language: get().language,
        device_uuid: get().deviceUuid,
        device_name: detectDeviceName(),
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
      });
      const { user, token } = res.data.data;
      await saveSecureItem(TOKEN_STORAGE_KEY, token);
      setApiClientToken(token);

      set({
        user,
        token,
        isOffline: false,
      });

      await get().refreshAllData();
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      if (get().token) {
        await apiClient.post('/auth/logout');
      }
    } catch {}
    await deleteSecureItem(TOKEN_STORAGE_KEY);
    setApiClientToken(null);
    set({
      user: null,
      token: null,
      authNotice: null,
      ...EMPTY_USER_DATA,
    });
  },

  forceSignOut: async (reason?: string) => {
    if (!get().token && !get().user) {
      if (reason) {
        set({ authNotice: reason });
      }
      return;
    }
    await deleteSecureItem(TOKEN_STORAGE_KEY);
    setApiClientToken(null);
    set({
      user: null,
      token: null,
      authNotice: reason || null,
      ...EMPTY_USER_DATA,
    });
  },

  clearAuthNotice: () => set({ authNotice: null }),

  refreshAllData: async () => {
    if (!get().token) {
      return;
    }
    await Promise.all([
      get().fetchWallets(),
      get().fetchTransfers(),
      get().fetchCategories(),
      get().fetchTransactions(),
      get().fetchBudgets(),
      get().fetchSavingsGoals(),
      get().fetchNotifications(),
      get().fetchCurrenciesAndRates(),
      get().fetchOverviewReport({ period: 'monthly' }),
    ]);

    if (!get().isOffline && get().token) {
      set({ lastSyncAt: new Date().toISOString() });
    }

    // Nếu có thao tác ngoại tuyến đang chờ trong hàng đợi thì tự động đồng bộ
    const queue = await getSyncQueueItems();
    const hasPending = queue.some((i) => i.status === 'pending' || i.status === 'failed');
    set({ syncQueue: queue });
    if (hasPending && !get().isOffline) {
      await get().runOfflineSync();
    }
  },

  fetchWallets: async () => {
    try {
      const res = await apiClient.get('/wallets');
      const wallets: Wallet[] = res.data.data.wallets || [];
      const summary = res.data.data.summary || get().netWorthSummary;
      set({ wallets, netWorthSummary: summary, isOffline: false });
      await cacheWalletsToSqlite(wallets);
    } catch {
      const cached = await getCachedWalletsFromSqlite();
      set({ wallets: cached, isOffline: true });
    }
  },

  fetchCategories: async () => {
    try {
      const res = await apiClient.get('/categories');
      const categories: Category[] = res.data.data || [];
      set({ categories });
      await cacheCategoriesToSqlite(categories);
    } catch {
      const cached = await getCachedCategoriesFromSqlite();
      set({ categories: cached });
    }
  },

  fetchTransactions: async (params = {}) => {
    try {
      const res = await apiClient.get('/transactions', { params });
      const items: Transaction[] = res.data.data.items || [];
      const summary = res.data.data.summary || get().transactionSummary;
      set({ transactions: items, transactionSummary: summary, isOffline: false });
      await cacheTransactionsToSqlite(items);
    } catch {
      const cached = await getCachedTransactionsFromSqlite();
      set({ transactions: cached, isOffline: true });
    }
  },

  createTransactionOrQueueOffline: async (payload, isMultipart = false, formData?: FormData) => {
    const txUuid = payload.uuid || generateUuid();
    try {
      if (isMultipart && formData) {
        formData.append('uuid', txUuid);
        await apiClient.post('/transactions', formData);
      } else {
        await apiClient.post('/transactions', { ...payload, uuid: txUuid });
      }
      await Promise.all([
        get().fetchWallets(),
        get().fetchTransactions(),
        get().fetchBudgets(),
        get().fetchNotifications(),
        get().fetchOverviewReport({ period: 'monthly' }),
      ]);
      return { offline: false };
    } catch (err: any) {
      // Nếu mất kết nối mạng (Network Error), tự động lưu vào Expo SQLite & hàng đợi sync_queue
      if (!err?.response) {
        const walletObj = get().wallets.find((w) => w.id === Number(payload.wallet_id));
        const categoryObj = get().categories.find((c) => c.id === Number(payload.category_id));

        const queueItem: Omit<SyncQueueItem, 'id'> = {
          idempotency_key: generateUuid(),
          entity_type: 'transaction',
          entity_uuid: txUuid,
          operation: 'create',
          client_version: 1,
          payload: {
            ...payload,
            wallet_name: walletObj?.name,
            category_name: categoryObj?.name,
          },
          status: 'pending',
          retry_count: 0,
          created_at: new Date().toISOString(),
        };

        await enqueueOfflineOperation(queueItem);
        const [cachedWallets, cachedTxs, queue] = await Promise.all([
          getCachedWalletsFromSqlite(),
          getCachedTransactionsFromSqlite(),
          getSyncQueueItems(),
        ]);
        set({
          isOffline: true,
          wallets: cachedWallets,
          transactions: cachedTxs,
          syncQueue: queue,
        });
        return { offline: true };
      }
      throw err;
    }
  },

  fetchTransfers: async () => {
    try {
      const res = await apiClient.get('/wallet-transfers');
      set({ transfers: res.data.data || [] });
    } catch {}
  },

  fetchBudgets: async (params = {}) => {
    try {
      const res = await apiClient.get('/budgets', { params });
      set({ budgets: res.data.data || [] });
    } catch {}
  },

  fetchSavingsGoals: async () => {
    try {
      const res = await apiClient.get('/savings-goals');
      set({ savingsGoals: res.data.data || [] });
    } catch {}
  },

  fetchRecurringTransactions: async () => {
    try {
      const res = await apiClient.get('/recurring-transactions');
      set({ recurringTransactions: res.data.data || [] });
    } catch {}
  },

  fetchNotifications: async () => {
    try {
      const res = await apiClient.get('/notifications');
      set({
        notifications: res.data.data.items || [],
        unreadNotificationCount: res.data.data.unread_count || 0,
      });
    } catch {}
  },

  fetchCurrenciesAndRates: async () => {
    try {
      const [cRes, rRes] = await Promise.all([
        apiClient.get('/currencies'),
        get().token ? apiClient.get('/exchange-rates') : Promise.resolve({ data: { data: [] } }),
      ]);
      set({
        currencies: cRes.data.data || [],
        exchangeRates: rRes.data.data || [],
      });
    } catch {}
  },

  fetchOverviewReport: async (params = { period: 'monthly' }) => {
    try {
      const res = await apiClient.get('/reports/overview', { params });
      set({ overviewReport: res.data.data });
    } catch {}
  },

  runOfflineSync: async () => {
    const queue = await getSyncQueueItems();
    const pendingItems = queue.filter((i) => i.status === 'pending' || i.status === 'failed');

    if (pendingItems.length === 0) {
      try {
        const statusRes = await apiClient.get('/sync/status');
        set({
          serverConflicts: statusRes.data.data.conflicts || [],
          syncStatus: (statusRes.data.data.pending_conflicts_count || 0) > 0 ? 'conflict' : 'success',
          lastSyncAt: new Date().toISOString(),
        });
      } catch {}
      return;
    }

    set({ syncStatus: 'syncing' });

    try {
      const pushRes = await apiClient.post('/sync/push', {
        device_uuid: get().deviceUuid,
        items: pendingItems.map((item) => ({
          idempotency_key: item.idempotency_key,
          entity_type: item.entity_type,
          entity_uuid: item.entity_uuid,
          operation: item.operation,
          client_version: item.client_version,
          payload: item.payload,
        })),
      });

      const results: any[] = pushRes.data.data.results || [];
      let hasConflict = false;

      for (const r of results) {
        if (r.status === 'conflict') {
          hasConflict = true;
        }
        await updateSyncQueueItemStatus(r.idempotency_key, r.status, {
          errorMessage: r.error_message,
          serverSnapshot: r.server_snapshot,
          syncLogId: r.sync_log_id,
        });
      }

      const updatedQueue = await getSyncQueueItems();
      const statusRes = await apiClient.get('/sync/status');

      set({
        syncQueue: updatedQueue,
        serverConflicts: statusRes.data.data.conflicts || [],
        syncStatus: hasConflict ? 'conflict' : 'success',
        lastSyncAt: new Date().toISOString(),
        isOffline: false,
      });

      await Promise.all([
        get().fetchWallets(),
        get().fetchTransactions(),
        get().fetchBudgets(),
        get().fetchOverviewReport({ period: 'monthly' }),
      ]);
    } catch (err: any) {
      for (const item of pendingItems) {
        await updateSyncQueueItemStatus(item.idempotency_key, 'failed', {
          errorMessage: err?.message || 'Sync error',
        });
      }
      const updatedQueue = await getSyncQueueItems();
      set({
        syncQueue: updatedQueue,
        syncStatus: 'failed',
      });
    }
  },

  resolveSyncConflict: async (syncLogId: number, resolution: 'keep_client' | 'keep_server') => {
    await apiClient.post('/sync/resolve-conflict', {
      sync_log_id: syncLogId,
      resolution,
    });
    await get().runOfflineSync();
  },
}));

setApiAuthFailureHandler(({ status, code, message }) => {
  const store = useAppStore.getState();
  if (!store.token) {
    return;
  }
  const fallback =
    status === 403 && code === 'ACCOUNT_LOCKED'
      ? store.language === 'en'
        ? 'Your account has been locked by the Administrator.'
        : 'Tài khoản của bạn đã bị Quản trị viên tạm khóa.'
      : store.language === 'en'
        ? 'Your session has expired. Please sign in again.'
        : 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  store.forceSignOut(message || fallback);
});