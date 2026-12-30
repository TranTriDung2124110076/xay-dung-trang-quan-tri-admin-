import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import {
  EmptyState,
  FintechCard,
  ScreenHeader,
  SectionHeader,
  WalletVisualCard,
} from '../../src/components/AppUI';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useAppStore } from '../../src/store/useAppStore';
import { PremiumTokens, useAppColors } from '../../src/theme';
import { formatCurrency, formatDate } from '../../src/utils/format';

export default function WalletsTabScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colors = useAppColors(theme.dark);
  const { isDesktop, isTablet, horizontalPadding, contentMaxWidth } = useResponsiveLayout();
  const { wallets, transfers, netWorthSummary, user, fetchTransfers, t } = useAppStore();

  useFocusEffect(
    useCallback(() => {
      fetchTransfers();
    }, [])
  );

  const isMultiCol = isDesktop || isTablet;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={t('walletManagement')}
        subtitle={`${wallets.length} ví đang quản lý • Đa tiền tệ`}
        showBack={false}
        rightAction={
          <TouchableOpacity
            onPress={() => router.push('/wallet/add')}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <MaterialCommunityIcons name="plus" size={17} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Thêm ví</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth + horizontalPadding * 2,
            paddingBottom: isDesktop ? 40 : 100,
          },
        ]}
      >
        {/* Total Net Worth Hero */}
        <LinearGradient
          colors={colors.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroLabel}>{t('totalNetWorth')}</Text>
              <Text style={styles.heroValue}>
                {formatCurrency(netWorthSummary.total_net_worth, user?.primary_currency)}
              </Text>
              <Text style={styles.heroHint}>
                Quy đổi tự động theo tỷ giá hiện hành về {user?.primary_currency?.code || 'VND'}
              </Text>
            </View>
          </View>

          <View style={styles.heroActions}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/wallet/add')}
              style={[styles.heroBtn, { backgroundColor: '#FFFFFF' }]}
            >
              <MaterialCommunityIcons name="wallet-plus-outline" size={18} color="#0F4C81" />
              <Text style={[styles.heroBtnText, { color: '#0F172A' }]}>{t('addWallet')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/wallet/transfer')}
              style={[styles.heroBtn, { backgroundColor: 'rgba(255,255,255,0.16)' }]}
            >
              <MaterialCommunityIcons name="swap-horizontal" size={18} color="#FFFFFF" />
              <Text style={[styles.heroBtnText, { color: '#FFFFFF' }]}>{t('transferMoney')}</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Wallets Visual Cards Grid */}
        <SectionHeader
          title="Danh sách ví tiền"
          actionLabel="Quản lý tỷ giá"
          onAction={() => router.push('/settings/exchange-rates')}
        />

        {wallets.length === 0 ? (
          <EmptyState
            icon="wallet-outline"
            title="Chưa có ví tiền nào"
            message="Tạo ví tiền mặt, ngân hàng hoặc ví ngoại tệ để bắt đầu theo dõi."
            actionLabel={t('addWallet')}
            onAction={() => router.push('/wallet/add')}
          />
        ) : (
          <View style={[styles.walletsGrid, isMultiCol && styles.walletsGridMulti]}>
            {wallets.map((w) => (
              <View key={w.uuid || w.id} style={isMultiCol ? { width: '48.8%' } : { width: '100%' }}>
                <WalletVisualCard
                  wallet={w}
                  onPress={() => router.push(`/wallet/${w.id}`)}
                />
              </View>
            ))}
          </View>
        )}

        {/* Recent Wallet Transfers */}
        <SectionHeader
          title={`Lịch sử chuyển tiền nội bộ (${transfers.length})`}
          actionLabel="Chuyển mới"
          onAction={() => router.push('/wallet/transfer')}
        />

        {transfers.length === 0 ? (
          <FintechCard>
            <Text style={{ color: colors.subtext, fontSize: 13, textAlign: 'center', paddingVertical: 8 }}>
              Chưa có giao dịch chuyển tiền nội bộ nào giữa các ví.
            </Text>
          </FintechCard>
        ) : (
          <FintechCard padded={false}>
            {transfers.slice(0, 6).map((tr, idx) => (
              <View
                key={tr.uuid || tr.id}
                style={[
                  styles.transferRow,
                  idx < Math.min(transfers.length, 6) - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.transferIcon, { backgroundColor: colors.transferSurface }]}>
                  <MaterialCommunityIcons name="swap-horizontal" size={20} color={colors.transfer} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.transferTitle, { color: colors.text }]} numberOfLines={1}>
                    {tr.from_wallet?.name} → {tr.to_wallet?.name}
                  </Text>
                  <Text style={[styles.transferSub, { color: colors.subtext }]}>
                    {formatDate(tr.transfer_date, true)} • Phí: {formatCurrency(tr.transfer_fee, tr.from_currency)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.transferAmt, { color: colors.text }]}>
                    {formatCurrency(tr.source_amount, tr.from_currency)}
                  </Text>
                  {tr.from_currency_id !== tr.to_currency_id ? (
                    <Text style={{ fontSize: 11, color: colors.income, fontWeight: '700' }}>
                      → {formatCurrency(tr.destination_amount, tr.to_currency)}
                    </Text>
                  ) : null}
                </View>
              </View>
            ))}
          </FintechCard>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingTop: 4 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  heroCard: {
    borderRadius: 22,
    padding: 22,
    ...PremiumTokens.shadow.floating,
  },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroLabel: { color: 'rgba(226,232,240,0.82)', fontSize: 13, fontWeight: '600' },
  heroValue: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 6,
    letterSpacing: -0.7,
    fontVariant: ['tabular-nums'],
  },
  heroHint: { color: 'rgba(226,232,240,0.72)', fontSize: 12, marginTop: 6 },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  heroBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 44,
    borderRadius: 12,
  },
  heroBtnText: { fontSize: 13.5, fontWeight: '700' },
  walletsGrid: { gap: 14 },
  walletsGridMulti: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  transferRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  transferIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  transferTitle: { fontSize: 13.5, fontWeight: '700' },
  transferSub: { fontSize: 11.5, marginTop: 2 },
  transferAmt: { fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
