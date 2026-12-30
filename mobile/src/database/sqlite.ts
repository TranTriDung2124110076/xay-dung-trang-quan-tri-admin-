import { Platform } from 'react-native';
import { Category, Currency, SyncQueueItem, Transaction, Wallet } from '../types';
import { type LocalSQLiteDatabase, openLocalSqliteDatabase } from './sqliteClient';

let dbInstance: LocalSQLiteDatabase | null = null;

const WEB_KEYS = {
  wallets: 'smart_expense_local_wallets',
  categories: 'smart_expense_local_categories',
  transactions: 'smart_expense_local_transactions',
  queue: 'smart_expense_sync_queue',
};

function webRead<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function webWrite(key: string, value: any): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/**
 * Mở kết nối Expo SQLite và tự động khởi tạo các bảng cục bộ phục vụ chế độ Ngoại tuyến (Offline-First).
 */
export async function getLocalDb(): Promise<LocalSQLiteDatabase | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openLocalSqliteDatabase('smart_expense_offline.db');
  if (!dbInstance) {
    return null;
  }

  await dbInstance.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS local_wallets (
      uuid TEXT PRIMARY KEY NOT NULL,
      id INTEGER,
      user_id INTEGER,
      currency_id INTEGER,
      currency_code TEXT DEFAULT 'VND',
      currency_symbol TEXT DEFAULT '₫',
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      initial_balance TEXT DEFAULT '0.0000',
      current_balance TEXT DEFAULT '0.0000',
      color TEXT DEFAULT '#1565C0',
      icon TEXT DEFAULT 'wallet',
      note TEXT,
      is_included_in_total INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      version INTEGER DEFAULT 1,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS local_categories (
      uuid TEXT PRIMARY KEY NOT NULL,
      id INTEGER,
      name TEXT NOT NULL,
      name_en TEXT,
      type TEXT NOT NULL,
      icon TEXT DEFAULT 'tag',
      color TEXT DEFAULT '#1976D2',
      is_system INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      version INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS local_transactions (
      uuid TEXT PRIMARY KEY NOT NULL,
      id INTEGER,
      wallet_id INTEGER,
      wallet_name TEXT,
      category_id INTEGER,
      category_name TEXT,
      category_icon TEXT,
      category_color TEXT,
      currency_code TEXT DEFAULT 'VND',
      currency_symbol TEXT DEFAULT '₫',
      type TEXT NOT NULL,
      amount TEXT NOT NULL,
      exchange_rate TEXT DEFAULT '1.00000000',
      converted_amount TEXT NOT NULL,
      transaction_date TEXT NOT NULL,
      title TEXT,
      note TEXT,
      local_receipt_uri TEXT,
      created_offline INTEGER DEFAULT 0,
      version INTEGER DEFAULT 1,
      is_deleted INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idempotency_key TEXT UNIQUE NOT NULL,
      entity_type TEXT NOT NULL,
      entity_uuid TEXT NOT NULL,
      operation TEXT NOT NULL,
      client_version INTEGER DEFAULT 1,
      payload TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      error_message TEXT,
      server_snapshot TEXT,
      sync_log_id INTEGER,
      retry_count INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  return dbInstance;
}

/**
 * Lưu danh sách Ví từ Server xuống SQLite cục bộ để xem khi mất mạng.
 */
export async function cacheWalletsToSqlite(wallets: Wallet[]): Promise<void> {
  const db = await getLocalDb();
  if (!db) {
    webWrite(WEB_KEYS.wallets, wallets);
    return;
  }

  for (const w of wallets) {
    await db.runAsync(
      `INSERT OR REPLACE INTO local_wallets
        (uuid, id, user_id, currency_id, currency_code, currency_symbol, name, type, initial_balance, current_balance, color, icon, note, is_included_in_total, is_active, version, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        w.uuid,
        w.id,
        w.user_id,
        w.currency_id,
        w.currency?.code ?? 'VND',
        w.currency?.symbol ?? '₫',
        w.name,
        w.type,
        String(w.initial_balance),
        String(w.current_balance),
        w.color || '#1565C0',
        w.icon || 'wallet',
        w.note ?? null,
        w.is_included_in_total ? 1 : 0,
        w.is_active ? 1 : 0,
        w.version ?? 1,
        new Date().toISOString(),
      ]
    );
  }
}

export async function getCachedWalletsFromSqlite(): Promise<Wallet[]> {
  const db = await getLocalDb();
  if (!db) return webRead<Wallet[]>(WEB_KEYS.wallets, []);

  const rows = await db.getAllAsync<any>('SELECT * FROM local_wallets WHERE is_active = 1 ORDER BY id ASC');
  return rows.map((r) => {
    const code = r.currency_code || 'VND';
    const usesEuropeanSeparators = code === 'VND' || code === 'EUR';
    return {
      id: r.id || 0,
      uuid: r.uuid,
      user_id: r.user_id || 0,
      currency_id: r.currency_id || 1,
      name: r.name,
      type: r.type,
      initial_balance: r.initial_balance,
      current_balance: r.current_balance,
      color: r.color,
      icon: r.icon,
      note: r.note,
      is_included_in_total: Boolean(r.is_included_in_total),
      is_active: Boolean(r.is_active),
      version: r.version || 1,
      currency: {
        id: r.currency_id || 1,
        code,
        name: code,
        symbol: r.currency_symbol || '₫',
        symbol_position: code === 'VND' ? 'after' : 'before',
        decimal_places: code === 'USD' || code === 'EUR' ? 2 : 0,
        thousand_separator: usesEuropeanSeparators ? '.' : ',',
        decimal_separator: usesEuropeanSeparators ? ',' : '.',
        is_default: code === 'VND',
        is_active: true,
      } as Currency,
    };
  });
}

export async function cacheCategoriesToSqlite(categories: Category[]): Promise<void> {
  const db = await getLocalDb();
  if (!db) {
    webWrite(WEB_KEYS.categories, categories);
    return;
  }

  for (const c of categories) {
    await db.runAsync(
      `INSERT OR REPLACE INTO local_categories
        (uuid, id, name, name_en, type, icon, color, is_system, is_active, version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        c.uuid,
        c.id,
        c.name_vi || c.name,
        c.name_en || c.name,
        c.type,
        c.icon || 'tag',
        c.color || '#1976D2',
        c.is_system ? 1 : 0,
        c.is_active ? 1 : 0,
        c.version ?? 1,
      ]
    );
  }
}

export async function getCachedCategoriesFromSqlite(): Promise<Category[]> {
  const db = await getLocalDb();
  if (!db) return webRead<Category[]>(WEB_KEYS.categories, []);

  const rows = await db.getAllAsync<any>('SELECT * FROM local_categories WHERE is_active = 1');
  return rows.map((r) => ({
    id: r.id || 0,
    uuid: r.uuid,
    user_id: null,
    parent_id: null,
    name: r.name,
    name_vi: r.name,
    name_en: r.name_en,
    type: r.type,
    icon: r.icon,
    color: r.color,
    is_system: Boolean(r.is_system),
    is_active: Boolean(r.is_active),
    sort_order: 0,
    version: r.version || 1,
  }));
}

export async function cacheTransactionsToSqlite(transactions: Transaction[]): Promise<void> {
  const db = await getLocalDb();
  if (!db) {
    webWrite(WEB_KEYS.transactions, transactions);
    return;
  }

  for (const t of transactions) {
    await db.runAsync(
      `INSERT OR REPLACE INTO local_transactions
        (uuid, id, wallet_id, wallet_name, category_id, category_name, category_icon, category_color, currency_code, currency_symbol, type, amount, exchange_rate, converted_amount, transaction_date, title, note, created_offline, version, is_deleted)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        t.uuid,
        t.id,
        t.wallet_id,
        t.wallet?.name ?? '',
        t.category_id,
        t.category?.name ?? '',
        t.category?.icon ?? 'cash',
        t.category?.color ?? '#1565C0',
        t.currency?.code ?? 'VND',
        t.currency?.symbol ?? '₫',
        t.type,
        String(t.amount),
        String(t.exchange_rate ?? '1.00000000'),
        String(t.converted_amount ?? t.amount),
        t.transaction_date,
        t.title ?? '',
        t.note ?? '',
        t.created_offline ? 1 : 0,
        t.version ?? 1,
      ]
    );
  }
}

export async function getCachedTransactionsFromSqlite(): Promise<Transaction[]> {
  const db = await getLocalDb();
  if (!db) return webRead<Transaction[]>(WEB_KEYS.transactions, []);

  const rows = await db.getAllAsync<any>(
    'SELECT * FROM local_transactions WHERE is_deleted = 0 ORDER BY transaction_date DESC'
  );
  const wallets = await getCachedWalletsFromSqlite();
  const walletsById = new Map(wallets.map((wallet) => [wallet.id, wallet]));
  return rows.map((r) => {
    const wallet = walletsById.get(r.wallet_id);
    return {
      id: r.id || 0,
      uuid: r.uuid,
      user_id: wallet?.user_id || 0,
      wallet_id: r.wallet_id,
      category_id: r.category_id,
      currency_id: wallet?.currency_id || 1,
      primary_currency_id: wallet?.currency_id || 1,
      type: r.type,
      amount: r.amount,
      exchange_rate: r.exchange_rate,
      converted_amount: r.converted_amount,
      transaction_date: r.transaction_date,
      title: r.title,
      note: r.note,
      location: null,
      created_offline: Boolean(r.created_offline),
      version: r.version || 1,
      wallet: wallet ?? {
        id: r.wallet_id,
        uuid: '',
        user_id: 0,
        name: r.wallet_name || 'Ví cục bộ',
        type: 'cash',
        initial_balance: '0',
        current_balance: '0',
        color: '#1565C0',
        icon: 'wallet',
        note: null,
        is_included_in_total: true,
        is_active: true,
        currency_id: 1,
        version: 1,
      },
      category: {
        id: r.category_id,
        uuid: '',
        user_id: null,
        parent_id: null,
        name: r.category_name || 'Danh mục',
        type: r.type,
        icon: r.category_icon || 'tag',
        color: r.category_color || '#1976D2',
        is_system: true,
        is_active: true,
        sort_order: 0,
        version: 1,
      },
      currency: wallet?.currency,
    };
  });
}

/**
 * Thêm một thao tác ngoại tuyến vào hàng đợi sync_queue và cập nhật ngay dữ liệu SQLite cục bộ.
 */
export async function enqueueOfflineOperation(item: Omit<SyncQueueItem, 'id'>): Promise<void> {
  const db = await getLocalDb();
  if (!db) {
    const queue = webRead<SyncQueueItem[]>(WEB_KEYS.queue, []);
    const nextId = queue.length > 0 ? Math.max(...queue.map((q) => q.id || 0)) + 1 : 1;
    const filtered = queue.filter((q) => q.idempotency_key !== item.idempotency_key);
    filtered.unshift({ ...item, id: nextId });
    webWrite(WEB_KEYS.queue, filtered);

    if (item.entity_type === 'transaction' && item.operation === 'create') {
      const payload = item.payload;
      const amount = Number(payload.amount);
      const walletId = Number(payload.wallet_id);
      const categoryId = Number(payload.category_id);
      const wallets = webRead<Wallet[]>(WEB_KEYS.wallets, []);
      const wallet = wallets.find((cachedWallet) => cachedWallet.id === walletId);
      const updatedWallet = wallet
        ? { ...wallet, current_balance: String(Number(wallet.current_balance) + (payload.type === 'income' ? amount : -amount)) }
        : undefined;

      if (updatedWallet) {
        webWrite(
          WEB_KEYS.wallets,
          wallets.map((cachedWallet) => cachedWallet.id === walletId ? updatedWallet : cachedWallet)
        );
      }

      const category = webRead<Category[]>(WEB_KEYS.categories, []).find(
        (cachedCategory) => cachedCategory.id === categoryId
      );
      const transaction: Transaction = {
        id: 0,
        uuid: item.entity_uuid,
        user_id: wallet?.user_id ?? 0,
        wallet_id: walletId,
        category_id: categoryId,
        currency_id: wallet?.currency_id ?? 1,
        primary_currency_id: wallet?.currency_id ?? 1,
        type: payload.type,
        amount: String(payload.amount),
        exchange_rate: '1.00000000',
        converted_amount: String(payload.amount),
        transaction_date: payload.transaction_date ?? new Date().toISOString(),
        title: payload.title ?? null,
        note: payload.note ?? null,
        location: null,
        created_offline: true,
        version: 1,
        wallet: updatedWallet ?? wallet,
        category,
        currency: wallet?.currency,
      };
      const transactions = webRead<Transaction[]>(WEB_KEYS.transactions, []);
      webWrite(
        WEB_KEYS.transactions,
        [transaction, ...transactions.filter((cachedTransaction) => cachedTransaction.uuid !== item.entity_uuid)]
      );
    }

    return;
  }

  await db.runAsync(
    `INSERT OR REPLACE INTO sync_queue
      (idempotency_key, entity_type, entity_uuid, operation, client_version, payload, status, error_message, server_snapshot, sync_log_id, retry_count, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.idempotency_key,
      item.entity_type,
      item.entity_uuid,
      item.operation,
      item.client_version,
      JSON.stringify(item.payload),
      item.status,
      item.error_message ?? null,
      item.server_snapshot ? JSON.stringify(item.server_snapshot) : null,
      item.sync_log_id ?? null,
      item.retry_count,
      item.created_at,
    ]
  );

  // Nếu là tạo giao dịch ngoại tuyến, lưu ngay vào local_transactions và cập nhật số dư local_wallets
  if (item.entity_type === 'transaction' && item.operation === 'create') {
    const p = item.payload;
    await db.runAsync(
      `INSERT OR REPLACE INTO local_transactions
        (uuid, id, wallet_id, wallet_name, category_id, category_name, category_icon, category_color, currency_code, currency_symbol, type, amount, exchange_rate, converted_amount, transaction_date, title, note, created_offline, version, is_deleted)
       VALUES (?, 0, ?, ?, ?, ?, 'cash', '#1565C0', 'VND', '₫', ?, ?, '1.00000000', ?, ?, ?, ?, 1, 1, 0)`,
      [
        item.entity_uuid,
        p.wallet_id,
        p.wallet_name ?? 'Ví ngoại tuyến',
        p.category_id,
        p.category_name ?? 'Giao dịch ngoại tuyến',
        p.type,
        String(p.amount),
        String(p.amount),
        p.transaction_date,
        p.title ?? 'Giao dịch ngoại tuyến',
        p.note ?? '',
      ]
    );

    const delta = p.type === 'income' ? Number(p.amount) : -Number(p.amount);
    await db.runAsync(
      `UPDATE local_wallets SET current_balance = CAST((CAST(current_balance AS REAL) + ?) AS TEXT) WHERE id = ?`,
      [delta, p.wallet_id]
    );
  }
}

export async function getSyncQueueItems(): Promise<SyncQueueItem[]> {
  const db = await getLocalDb();
  if (!db) return webRead<SyncQueueItem[]>(WEB_KEYS.queue, []);

  const rows = await db.getAllAsync<any>('SELECT * FROM sync_queue ORDER BY id DESC');
  return rows.map((r) => ({
    id: r.id,
    idempotency_key: r.idempotency_key,
    entity_type: r.entity_type,
    entity_uuid: r.entity_uuid,
    operation: r.operation,
    client_version: r.client_version,
    payload: JSON.parse(r.payload || '{}'),
    status: r.status,
    error_message: r.error_message,
    server_snapshot: r.server_snapshot ? JSON.parse(r.server_snapshot) : null,
    sync_log_id: r.sync_log_id,
    retry_count: r.retry_count,
    created_at: r.created_at,
  }));
}

export async function updateSyncQueueItemStatus(
  idempotencyKey: string,
  status: SyncQueueItem['status'],
  extra: { errorMessage?: string | null; serverSnapshot?: any; syncLogId?: number | null } = {}
): Promise<void> {
  const db = await getLocalDb();
  if (!db) {
    const queue = webRead<SyncQueueItem[]>(WEB_KEYS.queue, []);
    const updated = queue.map((q) => {
      if (q.idempotency_key !== idempotencyKey) return q;
      return {
        ...q,
        status,
        error_message: extra.errorMessage ?? null,
        server_snapshot: extra.serverSnapshot ?? q.server_snapshot,
        sync_log_id: extra.syncLogId ?? q.sync_log_id,
        retry_count: status === 'failed' ? (q.retry_count || 0) + 1 : q.retry_count || 0,
      };
    });
    webWrite(WEB_KEYS.queue, updated);
    return;
  }

  await db.runAsync(
    `UPDATE sync_queue
     SET status = ?,
         error_message = ?,
         server_snapshot = ?,
         sync_log_id = COALESCE(?, sync_log_id),
         retry_count = CASE WHEN ? = 'failed' THEN retry_count + 1 ELSE retry_count END
     WHERE idempotency_key = ?`,
    [
      status,
      extra.errorMessage ?? null,
      extra.serverSnapshot ? JSON.stringify(extra.serverSnapshot) : null,
      extra.syncLogId ?? null,
      status,
      idempotencyKey,
    ]
  );
}
/**
 * Lấy thống kê số lượng bản ghi đang lưu trữ ngoại tuyến trong Expo SQLite.
 */
export async function getLocalSqliteStats(): Promise<{
  walletsCount: number;
  categoriesCount: number;
  transactionsCount: number;
  pendingQueueCount: number;
  failedQueueCount: number;
  conflictQueueCount: number;
}> {
  const db = await getLocalDb();
  if (!db) {
    const wallets = webRead<Wallet[]>(WEB_KEYS.wallets, []);
    const categories = webRead<Category[]>(WEB_KEYS.categories, []);
    const transactions = webRead<Transaction[]>(WEB_KEYS.transactions, []);
    const queue = webRead<SyncQueueItem[]>(WEB_KEYS.queue, []);
    return {
      walletsCount: wallets.length,
      categoriesCount: categories.length,
      transactionsCount: transactions.length,
      pendingQueueCount: queue.filter((q) => q.status === 'pending').length,
      failedQueueCount: queue.filter((q) => q.status === 'failed').length,
      conflictQueueCount: queue.filter((q) => q.status === 'conflict').length,
    };
  }

  const w = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM local_wallets WHERE is_active = 1');
  const cat = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM local_categories WHERE is_active = 1');
  const tx = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM local_transactions WHERE is_deleted = 0');
  const p = await db.getFirstAsync<{ c: number }>("SELECT COUNT(*) as c FROM sync_queue WHERE status = 'pending'");
  const f = await db.getFirstAsync<{ c: number }>("SELECT COUNT(*) as c FROM sync_queue WHERE status = 'failed'");
  const cf = await db.getFirstAsync<{ c: number }>("SELECT COUNT(*) as c FROM sync_queue WHERE status = 'conflict'");

  return {
    walletsCount: w?.c ?? 0,
    categoriesCount: cat?.c ?? 0,
    transactionsCount: tx?.c ?? 0,
    pendingQueueCount: p?.c ?? 0,
    failedQueueCount: f?.c ?? 0,
    conflictQueueCount: cf?.c ?? 0,
  };
}

/**
 * Dọn dẹp các mục đã đồng bộ thành công (status = 'success') khỏi hàng đợi sync_queue.
 */
export async function clearSyncedQueueItems(): Promise<void> {
  const db = await getLocalDb();
  if (!db) {
    const queue = webRead<SyncQueueItem[]>(WEB_KEYS.queue, []);
    webWrite(
      WEB_KEYS.queue,
      queue.filter((q) => q.status !== 'success')
    );
    return;
  }
  await db.runAsync("DELETE FROM sync_queue WHERE status = 'success'");
}