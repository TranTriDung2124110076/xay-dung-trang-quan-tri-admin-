import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { ActivityIndicator, Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { useAppStore } from '../store/useAppStore';
import { PremiumTokens, useAppColors } from '../theme';
import { Transaction, Wallet } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  rightAction,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}) {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const insets = useSafeAreaInsets();
  const { horizontalPadding, contentMaxWidth } = useResponsiveLayout();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.background,
          paddingTop: Math.max(insets.top, Platform.OS === 'web' ? 16 : 8) + 8,
          paddingHorizontal: horizontalPadding,
          maxWidth: contentMaxWidth + horizontalPadding * 2,
        },
      ]}
    >
      <View style={styles.headerLeft}>
        {showBack && (
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.75}
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color={colors.text} />
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          <Text
            style={[styles.headerTitle, { color: colors.text }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.headerSubtitle, { color: colors.subtext }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction ? <View style={{ marginLeft: 10 }}>{rightAction}</View> : null}
    </View>
  );
}

export function FintechCard({
  children,
  style,
  padded = true,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);

  const cardStyle = [
    styles.fintechCard,
    {
      backgroundColor: theme.dark ? 'rgba(15, 23, 42, 0.76)' : 'rgba(255, 255, 255, 0.92)',
      borderColor: theme.dark ? 'rgba(148, 163, 184, 0.16)' : colors.border,
      padding: padded ? 16 : 0,
    },
    PremiumTokens.shadow.card,
    style,
  ];

  const webGlassProps =
    Platform.OS === 'web'
      ? ({ dataSet: onPress ? { 'se-glass': 'true', 'se-hover': 'lift' } : { 'se-glass': 'true' } } as any)
      : {};

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.82} onPress={onPress} style={cardStyle} {...webGlassProps}>
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle} {...webGlassProps}>
      {children}
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);

  return (
    <View style={[styles.sectionHeader, style]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} activeOpacity={0.7} style={styles.sectionActionBtn}>
          <Text style={[styles.sectionActionText, { color: colors.primary }]}>{actionLabel}</Text>
          <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: Array<{ value: T; label: string; icon?: string }>;
  value: T;
  onChange: (val: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);

  return (
    <View
      style={[
        styles.segmentedWrap,
        { backgroundColor: colors.surfaceVariant, borderColor: colors.border },
        style,
      ]}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <TouchableOpacity
            key={opt.value}
            activeOpacity={0.8}
            onPress={() => onChange(opt.value)}
            style={[
              styles.segmentedItem,
              active && [
                styles.segmentedItemActive,
                { backgroundColor: colors.surface },
                PremiumTokens.shadow.card,
              ],
            ]}
          >
            {opt.icon ? (
              <MaterialCommunityIcons
                name={opt.icon as any}
                size={15}
                color={active ? colors.primary : colors.subtext}
              />
            ) : null}
            <Text
              numberOfLines={1}
              style={[
                styles.segmentedLabel,
                {
                  color: active ? colors.text : colors.subtext,
                  fontWeight: active ? '700' : '600',
                },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const WALLET_TYPE_META: Record<string, { label: string; icon: string }> = {
  cash: { label: 'Tiền mặt', icon: 'cash' },
  bank: { label: 'Ngân hàng', icon: 'bank-outline' },
  e_wallet: { label: 'Ví điện tử', icon: 'cellphone-nfc' },
  savings: { label: 'Tiết kiệm', icon: 'piggy-bank-outline' },
  other: { label: 'Ví khác', icon: 'wallet-outline' },
};

function buildWalletGradient(hex?: string): [string, string] {
  const base = hex || '#0F4C81';
  const map: Record<string, [string, string]> = {
    '#2E7D32': ['#0F5132', '#198754'],
    '#1565C0': ['#0B2E59', '#1D63B8'],
    '#6A1B9A': ['#3B0D63', '#7B2CBF'],
    '#D81B60': ['#880E4F', '#D81B60'],
    '#EF6C00': ['#9A3412', '#EA580C'],
    '#00838F': ['#0F4C5C', '#0E9AA7'],
  };
  return map[base.toUpperCase()] || [base, '#0F172A'];
}

export function WalletVisualCard({
  wallet,
  compact = false,
  hideBalance = false,
  onPress,
  style,
}: {
  wallet: Wallet;
  compact?: boolean;
  hideBalance?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const meta = WALLET_TYPE_META[wallet.type] || WALLET_TYPE_META.other;
  const gradient = buildWalletGradient(wallet.color);

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[compact ? styles.walletCardCompactWrap : styles.walletCardFullWrap, style]}
      {...(Platform.OS === 'web' ? ({ dataSet: { 'se-card3d': 'true' } } as any) : {})}
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.walletCardGrad,
          { borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' },
          compact ? { padding: 16, minHeight: 142 } : { padding: 20, minHeight: 176 },
        ]}
      >
        <View style={styles.walletGlowCircle1} />
        <View style={styles.walletGlowCircle2} />

        {/* Metallic EMV Chip + Type Pill + NFC */}
        <View style={styles.walletCardTop}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <LinearGradient
              colors={['#FDE68A', '#D97706', '#FEF3C7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 28,
                height: 20,
                borderRadius: 5,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.45)',
              }}
            />
            <View style={styles.walletTypePill}>
              <MaterialCommunityIcons name={meta.icon as any} size={13} color="#FFFFFF" />
              <Text style={styles.walletTypeText}>{meta.label}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <MaterialCommunityIcons name="contactless-payment" size={17} color="rgba(255,255,255,0.75)" />
            <View style={styles.walletCurrencyBadge}>
              <Text style={styles.walletCurrencyText}>{wallet.currency?.code || 'VND'}</Text>
            </View>
          </View>
        </View>

        <View style={{ marginTop: compact ? 16 : 22 }}>
          <Text style={styles.walletCardName} numberOfLines={1}>
            {wallet.name}
          </Text>
          <Text
            style={[
              styles.walletCardBalance,
              { fontSize: compact ? 19 : 25, letterSpacing: -0.5 },
            ]}
            numberOfLines={1}
          >
            {hideBalance ? '••••••••' : formatCurrency(wallet.current_balance, wallet.currency)}
          </Text>
          <View style={{ minHeight: 14, marginTop: 4 }}>
            {wallet.type === 'bank' && wallet.currency?.code === 'VND' ? (
              <Text
                style={{ color: 'rgba(255,255,255,0.82)', fontSize: 10.5, fontWeight: '700' }}
                numberOfLines={1}
              >
                Lãi ước tính {Number(wallet.interest_rate || 0)}%/năm
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.walletCardBottom}>
          <Text style={[styles.walletCardSub, { letterSpacing: 1.4, fontWeight: '600' }]}>
            •••• •••• {String(wallet.id || 1).padStart(4, '0')}
          </Text>
          <View style={styles.walletStatusDotRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: wallet.is_active ? '#34D399' : '#94A3B8' },
              ]}
            />
            <Text style={styles.walletCardSub}>
              {wallet.is_active ? 'LIVE' : 'LOCKED'}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export function TransactionRow({
  tx,
  isLast = false,
  hideAmount = false,
  onPress,
}: {
  tx: Transaction;
  isLast?: boolean;
  hideAmount?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const isIncome = tx.type === 'income';
  const accent = tx.category?.color || (isIncome ? colors.income : colors.expense);
  const iconName = tx.category?.icon || (isIncome ? 'cash-plus' : 'shopping-outline');

  return (
    <TouchableOpacity
      activeOpacity={0.72}
      onPress={onPress}
      style={[
        styles.txRow,
        !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
      ]}
    >
      <View style={[styles.txIconBox, { backgroundColor: `${accent}18` }]}>
        <MaterialCommunityIcons name={iconName as any} size={20} color={accent} />
      </View>

      <View style={{ flex: 1, marginRight: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[styles.txTitle, { color: colors.text }]} numberOfLines={1}>
            {tx.title || tx.category?.name || 'Giao dịch'}
          </Text>
          {tx.created_offline ? (
            <View style={[styles.txMiniBadge, { backgroundColor: colors.warningSurface }]}>
              <Text style={[styles.txMiniBadgeText, { color: colors.warning }]}>SQLite</Text>
            </View>
          ) : null}
          {tx.images && tx.images.length > 0 ? (
            <MaterialCommunityIcons name="paperclip" size={14} color={colors.subtext} />
          ) : null}
        </View>
        <Text style={[styles.txMeta, { color: colors.subtext }]} numberOfLines={1}>
          {tx.category?.name || 'Khác'} • {tx.wallet?.name || 'Ví'} • {formatDate(tx.transaction_date, true)}
        </Text>
      </View>

      <View style={{ alignItems: 'flex-end' }}>
        <Text
          style={[
            styles.txAmount,
            { color: isIncome ? colors.income : colors.expense },
          ]}
        >
          {hideAmount
            ? '••••••'
            : `${isIncome ? '+' : '-'}${formatCurrency(tx.amount, tx.currency)}`}
        </Text>
        {tx.currency && tx.exchange_rate && Number(tx.exchange_rate) !== 1 ? (
          <Text style={[styles.txConverted, { color: colors.subtext }]}>
            ≈ {Number(tx.converted_amount).toLocaleString('vi-VN')} ₫
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export function QuickAddModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);

  const actions = [
    {
      title: 'Thêm khoản chi',
      desc: 'Ghi nhận chi tiêu, đính kèm ảnh hóa đơn',
      icon: 'arrow-top-right',
      color: colors.expense,
      bg: colors.expenseSurface,
      route: '/transaction/add-expense',
    },
    {
      title: 'Thêm khoản thu',
      desc: 'Lương, thưởng, thu nhập làm thêm',
      icon: 'arrow-bottom-left',
      color: colors.income,
      bg: colors.incomeSurface,
      route: '/transaction/add-income',
    },
    {
      title: 'Chuyển tiền giữa các ví',
      desc: 'Chuyển nội bộ cùng hoặc khác loại tiền tệ',
      icon: 'swap-horizontal',
      color: colors.transfer,
      bg: colors.transferSurface,
      route: '/wallet/transfer',
    },
    {
      title: 'Thêm ví tiền mới',
      desc: 'Tiền mặt, Ngân hàng, Ví điện tử, Tiết kiệm',
      icon: 'wallet-plus-outline',
      color: colors.primary,
      bg: colors.primarySoft,
      route: '/wallet/add',
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.modalSheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Thao tác nhanh</Text>
            <TouchableOpacity onPress={onClose} style={[styles.modalCloseBtn, { backgroundColor: colors.surfaceVariant }]}>
              <MaterialCommunityIcons name="close" size={18} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <View style={{ gap: 10 }}>
            {actions.map((act) => (
              <TouchableOpacity
                key={act.route}
                activeOpacity={0.78}
                onPress={() => {
                  onClose();
                  router.push(act.route as any);
                }}
                style={[styles.modalActionRow, { backgroundColor: colors.background, borderColor: colors.border }]}
              >
                <View style={[styles.modalActionIcon, { backgroundColor: act.bg }]}>
                  <MaterialCommunityIcons name={act.icon as any} size={22} color={act.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalActionTitle, { color: colors.text }]}>{act.title}</Text>
                  <Text style={[styles.modalActionDesc, { color: colors.subtext }]}>{act.desc}</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function OfflineSyncBanner() {
  const router = useRouter();
  const { isOffline, syncQueue, t } = useAppStore();
  const pendingCount = syncQueue.filter(
    (i) => i.status === 'pending' || i.status === 'failed' || i.status === 'conflict'
  ).length;

  if (!isOffline && pendingCount === 0) {
    return null;
  }

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => router.push('/settings/sync-status')}
      style={[
        styles.offlineBanner,
        { backgroundColor: isOffline ? '#C2410C' : '#0F4C81' },
      ]}
    >
      <MaterialCommunityIcons
        name={isOffline ? 'cloud-off-outline' : 'cloud-sync-outline'}
        size={17}
        color="#FFFFFF"
      />
      <Text style={styles.offlineBannerText} numberOfLines={2}>
        {isOffline
          ? t('offlineBanner')
          : `Đang có ${pendingCount} thao tác ngoại tuyến chờ đồng bộ. Nhấn để xem chi tiết.`}
      </Text>
      <MaterialCommunityIcons name="chevron-right" size={18} color="#FFFFFF" />
    </TouchableOpacity>
  );
}

export function EmptyState({
  icon = 'inbox-outline',
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon?: any;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { t } = useAppStore();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);

  return (
    <FintechCard style={styles.emptyCard}>
      <View style={styles.emptyContent}>
        <View style={[styles.emptyIconCircle, { backgroundColor: colors.primarySoft }]}>
          <MaterialCommunityIcons name={icon} size={32} color={colors.primary} />
        </View>
        {title ? (
          <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
        ) : null}
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          {message || t('emptyData')}
        </Text>
        {actionLabel && onAction ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onAction}
            style={[styles.emptyActionBtn, { backgroundColor: colors.primary }]}
          >
            <MaterialCommunityIcons name="plus" size={17} color="#FFFFFF" />
            <Text style={styles.emptyActionText}>{actionLabel}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </FintechCard>
  );
}

export function LoadingView({ message }: { message?: string }) {
  const { t } = useAppStore();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);

  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={{ marginTop: 12, color: colors.subtext, fontSize: 13 }}>
        {message || t('loading')}
      </Text>
    </View>
  );
}

export function ConfirmDeleteDialog({
  visible,
  title,
  message,
  onConfirm,
  onDismiss,
  loading = false,
}: {
  visible: boolean;
  title?: string;
  message?: string;
  onConfirm: () => void;
  onDismiss: () => void;
  loading?: boolean;
}) {
  const { t } = useAppStore();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss} style={{ borderRadius: 20, backgroundColor: colors.surface }}>
        <Dialog.Title style={{ fontWeight: '700' }}>{title || t('confirmDeleteTitle')}</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium" style={{ color: colors.subtext, lineHeight: 21 }}>
            {message || t('confirmDeleteMessage')}
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss} disabled={loading}>
            {t('cancel')}
          </Button>
          <Button
            mode="contained"
            buttonColor={colors.expense}
            textColor="#FFFFFF"
            onPress={onConfirm}
            loading={loading}
          >
            {t('delete')}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    alignSelf: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backBtn: {
    marginRight: 12,
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  fintechCard: {
    borderRadius: PremiumTokens.radius.lg,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  sectionActionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  segmentedWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  segmentedItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  segmentedItemActive: {},
  segmentedLabel: {
    fontSize: 13,
  },
  walletCardCompactWrap: {
    width: 210,
    borderRadius: 18,
    overflow: 'hidden',
    ...PremiumTokens.shadow.soft,
  },
  walletCardFullWrap: {
    borderRadius: 20,
    overflow: 'hidden',
    ...PremiumTokens.shadow.soft,
  },
  walletCardGrad: {
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
  },
  walletGlowCircle1: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -36,
    right: -28,
  },
  walletGlowCircle2: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -24,
    left: -18,
  },
  walletCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletTypePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  walletTypeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  walletCurrencyBadge: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  walletCurrencyText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  walletCardName: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  walletCardBalance: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  walletCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  walletCardSub: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11,
    fontWeight: '500',
  },
  walletStatusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 12,
  },
  txIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  txMeta: {
    fontSize: 12,
    marginTop: 3,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  txConverted: {
    fontSize: 11,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  txMiniBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  txMiniBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    ...PremiumTokens.shadow.floating,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
  },
  modalActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalActionDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 16,
    gap: 8,
  },
  offlineBannerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  emptyCard: {
    marginVertical: 10,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 22,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    maxWidth: 280,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 16,
  },
  emptyActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  loadingWrap: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
