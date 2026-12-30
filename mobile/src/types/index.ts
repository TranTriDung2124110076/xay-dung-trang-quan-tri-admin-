export type LanguageCode = 'vi' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';
export type WalletType = 'cash' | 'bank' | 'e_wallet' | 'savings' | 'other';
export type TransactionType = 'income' | 'expense';
export type FrequencyType = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Currency {
  id: number;
  code: string;
  name: string;
  name_vi?: string;
  name_en?: string;
  symbol: string;
  symbol_position: 'before' | 'after';
  decimal_places: number;
  thousand_separator: string;
  decimal_separator: string;
  is_default: boolean;
  is_active: boolean;
}

export interface ExchangeRate {
  id: number;
  from_currency_id: number;
  to_currency_id: number;
  from_currency?: Currency;
  to_currency?: Currency;
  rate: string;
  effective_date: string;
  source: string;
  is_active: boolean;
}

export interface UserSetting {
  theme_mode: ThemeMode;
  language: LanguageCode;
  daily_reminder_enabled: boolean;
  daily_reminder_time: string | null;
  budget_alert_enabled: boolean;
  budget_warning_threshold: string | number;
  auto_sync_enabled: boolean;
}

export interface User {
  id: number;
  uuid: string;
  username: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  roles?: string[];
  is_admin?: boolean;
  primary_currency?: Currency;
  settings?: UserSetting;
}

export interface Wallet {
  id: number;
  uuid: string;
  user_id: number;
  name: string;
  type: WalletType;
  initial_balance: string;
  current_balance: string;
  interest_rate?: string;
  accrued_interest?: string;
  color: string;
  icon: string;
  note: string | null;
  is_included_in_total: boolean;
  is_active: boolean;
  currency_id: number;
  currency?: Currency;
  version: number;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: number;
  uuid: string;
  user_id: number | null;
  parent_id: number | null;
  name: string;
  name_vi?: string;
  name_en?: string;
  type: TransactionType;
  icon: string;
  color: string;
  is_system: boolean;
  is_active: boolean;
  sort_order: number;
  version: number;
}

export interface TransactionImage {
  id: number;
  uuid: string;
  transaction_id: number;
  image_url: string | null;
  image_path: string;
  local_uri: string | null;
}

export interface Transaction {
  id: number;
  uuid: string;
  user_id: number;
  wallet_id: number;
  category_id: number;
  currency_id: number;
  primary_currency_id: number;
  type: TransactionType;
  amount: string;
  exchange_rate: string;
  converted_amount: string;
  transaction_date: string;
  title: string | null;
  note: string | null;
  location: string | null;
  created_offline: boolean;
  version: number;
  wallet?: Wallet;
  category?: Category;
  currency?: Currency;
  images?: TransactionImage[];
}

export interface WalletTransfer {
  id: number;
  uuid: string;
  from_wallet_id: number;
  to_wallet_id: number;
  from_currency_id: number;
  to_currency_id: number;
  source_amount: string;
  exchange_rate: string;
  destination_amount: string;
  transfer_fee: string;
  transfer_date: string;
  note: string | null;
  version: number;
  from_wallet?: Wallet;
  to_wallet?: Wallet;
  from_currency?: Currency;
  to_currency?: Currency;
}

export interface BudgetCategoryItem {
  id: number;
  uuid: string;
  budget_id: number;
  category_id: number;
  category?: Category;
  limit_amount: string;
  spent_amount: string;
  remaining_amount: string;
  usage_percent: number;
  warning_threshold: string;
  is_warning: boolean;
  is_exceeded: boolean;
}

export interface Budget {
  id: number;
  uuid: string;
  name: string;
  month: number;
  year: number;
  start_date: string;
  end_date: string;
  total_limit: string;
  spent_amount: string;
  remaining_amount: string;
  usage_percent: number;
  warning_threshold: string;
  is_warning: boolean;
  is_exceeded: boolean;
  note: string | null;
  currency?: Currency;
  wallet?: Wallet;
  categories?: BudgetCategoryItem[];
}

export interface SavingsContribution {
  id: number;
  uuid: string;
  savings_goal_id: number;
  from_wallet_id: number | null;
  amount: string;
  exchange_rate: string;
  goal_added_amount: string;
  contribution_date: string;
  note: string | null;
  from_wallet?: Wallet;
  currency?: Currency;
}

export interface SavingsGoal {
  id: number;
  uuid: string;
  name: string;
  target_amount: string;
  current_amount: string;
  remaining_amount: string;
  progress_percent: number;
  start_date: string;
  deadline_date: string;
  color: string;
  icon: string;
  status: 'in_progress' | 'completed' | 'cancelled';
  note: string | null;
  currency?: Currency;
  wallet?: Wallet;
  contributions?: SavingsContribution[];
}

export interface RecurringTransaction {
  id: number;
  uuid: string;
  wallet_id: number;
  category_id: number;
  currency_id: number;
  title: string;
  type: TransactionType;
  amount: string;
  frequency: FrequencyType;
  interval_count: number;
  start_date: string;
  end_date: string | null;
  next_due_date: string;
  last_processed_date: string | null;
  auto_create_transaction: boolean;
  is_active: boolean;
  note: string | null;
  wallet?: Wallet;
  category?: Category;
  currency?: Currency;
}

export interface AppNotification {
  id: number;
  uuid: string;
  type: string;
  title: string;
  message: string;
  reference_type: string | null;
  reference_uuid: string | null;
  is_read: boolean;
  created_at: string;
}

export interface SyncQueueItem {
  id?: number;
  idempotency_key: string;
  entity_type:
    | 'wallet'
    | 'category'
    | 'transaction'
    | 'wallet_transfer'
    | 'budget'
    | 'savings_goal'
    | 'savings_contribution'
    | 'recurring_transaction';
  entity_uuid: string;
  operation: 'create' | 'update' | 'delete';
  client_version: number;
  payload: Record<string, any>;
  status: 'pending' | 'syncing' | 'success' | 'conflict' | 'failed';
  error_message?: string | null;
  server_snapshot?: Record<string, any> | null;
  sync_log_id?: number | null;
  retry_count: number;
  created_at: string;
}