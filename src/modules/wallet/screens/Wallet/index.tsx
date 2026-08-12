import React from 'react';
import { ScrollView, BackHandler, RefreshControl } from 'react-native';
import { ScreenWrapper, View, Text, SecondaryHeader, WalletCard, TouchableOpacity, EmptyState, Loader } from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { formatFullDateTime, formatDate } from '@utils';
import { createStyles } from './styles';

import { useAuthStore } from '@store/useAuthStore';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@navigation/NavigationTypes';
import TransactionItem from '../../components/TransactionItem';
import { useSupplierWalletBalance, useSupplierWalletTransactions, useEngineerWalletBalance, useEngineerWalletTransactions } from '@hooks';
import { WalletIcon } from '@icons';
import { Shimmer } from '@components';

const WalletScreen = () => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const user = useAuthStore(state => state.user);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        navigation.navigate('Main', { screen: 'Home' });
        return true;
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => subscription.remove();
    }, [navigation])
  );

  const isSupplier = user?.role === 'supplier';

  const { data: supplierBalance, isLoading: isBalanceLoading, refetch: refetchBalance } = useSupplierWalletBalance(isSupplier);
  const { data: supplierTransactions, isLoading: isTransactionsLoading, refetch: refetchTransactions } = useSupplierWalletTransactions({ page: 1, limit: 3 }, isSupplier);

  const { data: engineerBalance, isLoading: isEngBalanceLoading, refetch: refetchEngBalance } = useEngineerWalletBalance(!isSupplier);
  const { data: engineerTransactions, isLoading: isEngTransactionsLoading, refetch: refetchEngTransactions } = useEngineerWalletTransactions({ page: 1, limit: 3 }, !isSupplier);

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    if (isSupplier) {
      await Promise.all([refetchBalance(), refetchTransactions()]);
    } else {
      await Promise.all([refetchEngBalance(), refetchEngTransactions()]);
    }
    setRefreshing(false);
  }, [isSupplier, refetchBalance, refetchTransactions, refetchEngBalance, refetchEngTransactions]);




  const isLoadingCombined = isSupplier
    ? (isBalanceLoading || isTransactionsLoading)
    : (isEngBalanceLoading || isEngTransactionsLoading);

  if (isLoadingCombined) {
    return (
      <ScreenWrapper statusBarColor={theme.colors.successDeep} barStyle="light-content" withBottomInset={false}>
        <View style={styles.headerBackground} />
        <SecondaryHeader
          title={t('main.wallet.title', 'Wallet')}
          backgroundColor="transparent"
          titleColor={theme.colors.white}
          backIconColor={theme.colors.white}
          onBack={() => navigation.navigate('Main', { screen: 'Home' })}
        />
        <View style={{ flex: 1, padding: 16 }}>
          {/* Wallet Card Shimmer */}
          <View style={{ backgroundColor: theme.colors.white, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Shimmer width={100} height={14} borderRadius={4} />
              <Shimmer width={80} height={12} borderRadius={4} />
            </View>
            <View style={{ marginTop: 12 }}>
              <Shimmer width={150} height={32} borderRadius={4} />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              <Shimmer width="48%" height={40} borderRadius={8} />
              <Shimmer width="48%" height={40} borderRadius={8} />
            </View>
          </View>
          
          {/* Stats Row Shimmer */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={{ flex: 1, backgroundColor: theme.colors.white, borderRadius: 12, padding: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
                <Shimmer width="80%" height={10} borderRadius={2} style={{ marginBottom: 8 }} />
                <Shimmer width="60%" height={16} borderRadius={4} />
              </View>
            ))}
          </View>
          
          {/* Recent Transactions Shimmer */}
          <View style={{ marginTop: 16, gap: 12 }}>
            <Shimmer width={120} height={16} borderRadius={4} style={{ marginBottom: 8 }} />
            {[1, 2, 3].map((i) => (
              <View key={i} style={{ backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
                <Shimmer width={40} height={40} borderRadius={20} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Shimmer width="60%" height={14} borderRadius={4} style={{ marginBottom: 6 }} />
                  <Shimmer width="40%" height={12} borderRadius={4} />
                </View>
                <Shimmer width={60} height={16} borderRadius={4} />
              </View>
            ))}
          </View>
        </View>
      </ScreenWrapper>
    );
  }

  const balanceVal = isSupplier
    ? (supplierBalance?.wallet?.walletBalance ?? 0)
    : (engineerBalance?.wallet?.walletBalance ?? 0);

  const recentTransactions = isSupplier
    ? (supplierTransactions?.transactions || []).slice(0, 3).map((tx: any) => ({
      id: tx.transactionId || tx._id || tx.id,
      date: formatDate(tx.date || tx.createdAt),
      fee: tx.grandTotal || tx.amount || 0,
      charges: tx.platformFee || 0,
      net: tx.netEarnings !== undefined ? tx.netEarnings : tx.amount || 0,
      type: tx.type || (tx.amount < 0 ? 'debit' : 'credit'),
      title: tx.description,
      status: tx.type === 'penalty' || tx.type === 'debit' ? 'Deduction' : 'Completed',
    }))
    : (engineerTransactions?.transactions || []).slice(0, 3).map((tx: any) => ({
      id: tx.transactionId || tx._id || tx.id,
      date: formatDate(tx.date || tx.createdAt),
      fee: tx.grandTotal || tx.amount || 0,
      charges: tx.platformFee || 0,
      net: tx.netEarnings !== undefined ? tx.netEarnings : tx.amount || 0,
      type: tx.type || (tx.amount < 0 ? 'debit' : 'credit'),
      title: tx.description,
      status: tx.type === 'penalty' || tx.type === 'debit' ? 'Deduction' : 'Completed',
    }));

  const renderWarningNotification = () => {
    const wallet = isSupplier ? supplierBalance?.wallet : engineerBalance?.wallet;
    const count = wallet?.totalRejectedAfterAccept ?? 0;
    const amount = wallet?.penaltyAmount ?? 0;

    if (isSupplier) {
      return (
        <View style={styles.warningCard}>
          <Text size={12} variant="bold" color={theme.colors.primaryRed} style={{ marginBottom: 4 }}>
            Your settlement amount will be credited within 24 hours.
          </Text>
          <Text size={12} color={theme.colors.textPrimary} style={{ marginBottom: 2 }}>
            Rejected Orders/Jobs: <Text variant="semiBold">{count}</Text>
          </Text>
          <Text size={12} color={theme.colors.textPrimary} style={{ marginBottom: 6 }}>
            Open Penalties: <Text variant="semiBold">₹{amount}</Text>
          </Text>
          <Text size={11} color={theme.colors.gray600}>
            Any pending penalties or rejected order charges will be deducted from your next settlement.
          </Text>
        </View>
      );
    } else {
      return (
        <View style={styles.warningCard}>
          <Text size={12} variant="bold" color={theme.colors.primaryRed} style={{ marginBottom: 4 }}>
            Settlement will be processed within 24 hours.
          </Text>
          <Text size={12} color={theme.colors.textPrimary} style={{ marginBottom: 2 }}>
            Rejected Jobs/Orders: <Text variant="semiBold">{count}</Text>
          </Text>
          <Text size={12} color={theme.colors.textPrimary} style={{ marginBottom: 6 }}>
            Pending Penalties: <Text variant="semiBold">₹{amount}</Text>
          </Text>
          <Text size={11} color={theme.colors.gray600}>
            Please note that any outstanding penalties, rejected job charges, or other applicable deductions will be adjusted in future settlements.
          </Text>
        </View>
      );
    }
  };

  return (
    <ScreenWrapper statusBarColor={theme.colors.successDeep} barStyle="light-content" withBottomInset={false}>
      <View style={styles.headerBackground} />
      <SecondaryHeader
        title={t('main.wallet.title', 'Wallet')}
        backgroundColor="transparent"
        titleColor={theme.colors.white}
        backIconColor={theme.colors.white}
        onBack={() => navigation.navigate('Main', { screen: 'Home' })}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.DeepGreen]}
            tintColor={theme.colors.DeepGreen}
          />
        }
      >
        <WalletCard
          balance={balanceVal}
          minWithdrawal={200}
          onWithdraw={() => navigation.navigate('WithdrawMoney')}
          onViewStatement={() => navigation.navigate('ViewStatement')}
        />

        {isSupplier ? (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text size={10} color={theme.colors.gray500} style={{ textAlign: 'center' }}>
                {t('main.wallet.totalEarnings', 'Total Earnings')}
              </Text>
              <Text size={14} variant="bold" color={theme.colors.textPrimary}>
                ₹{supplierBalance?.wallet?.totalEarnings ?? 0}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text size={10} color={theme.colors.gray500} style={{ textAlign: 'center' }}>
                {t('main.wallet.totalOrders', 'Total Orders')}
              </Text>
              <Text size={14} variant="bold" color={theme.colors.AzureBlue}>
                {supplierBalance?.wallet?.totalOrders ?? 0}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text size={10} color={theme.colors.gray500} style={{ textAlign: 'center' }}>
                {t('main.wallet.penaltyAmount', 'Penalty Amount')}
              </Text>
              <Text size={14} variant="bold" color={theme.colors.danger}>
                ₹{supplierBalance?.wallet?.penaltyAmount ?? 0}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text size={10} color={theme.colors.gray500} style={{ textAlign: 'center' }}>
                {t('main.wallet.totalEarnings', 'Total Earnings')}
              </Text>
              <Text size={14} variant="bold" color={theme.colors.textPrimary}>
                ₹{engineerBalance?.wallet?.totalEarnings ?? 0}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text size={10} color={theme.colors.gray500} style={{ textAlign: 'center' }}>
                {t('main.wallet.totalJobs', 'Total Jobs')}
              </Text>
              <Text size={14} variant="bold" color={theme.colors.AzureBlue}>
                {engineerBalance?.wallet?.totalJobsCompleted ?? 0}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text size={10} color={theme.colors.gray500} style={{ textAlign: 'center' }}>
                {t('main.wallet.penaltyAmount', 'Penalty Amount')}
              </Text>
              <Text size={14} variant="bold" color={theme.colors.danger}>
                ₹{engineerBalance?.wallet?.penaltyAmount ?? 0}
              </Text>
            </View>
          </View>
        )}

        {renderWarningNotification()}

        <TouchableOpacity
          style={styles.payoutStatusBtn}
          onPress={() => navigation.navigate('PayoutStatus')}
        >
          <Text size={13} variant="semiBold" color={theme.colors.textPrimary}>
            {t('main.wallet.viewPayoutStatus', 'View Payout Status')} →
          </Text>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text variant="medium" size={12} color={theme.colors.textPrimary}>
            {t('main.wallet.transactions', 'Transactions')}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('ViewStatement')}>
            <Text size={12} variant="medium" color={theme.colors.primary}>{t('common.viewAll', 'View All')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.transactionList}>
          {recentTransactions.length > 0 ? (
            recentTransactions.map((tx: any, index: number) => (
              <TransactionItem key={index} {...tx} isSupplier={isSupplier} />
            ))
          ) : (
            <View style={{ paddingVertical: 40, alignItems: 'center', justifyContent: 'center' }}>
              <EmptyState
                icon={<WalletIcon size={48} color={theme.colors.gray300} />}
                title={t('main.wallet.noTransactions', 'No transaction history available')}
              // subtitle={t('main.wallet.noTransactionsDesc', 'Your recent transactions will appear here.')}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default WalletScreen;
