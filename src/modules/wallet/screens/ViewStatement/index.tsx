import React, { useMemo } from 'react';
import { ScreenWrapper, View, Text, SecondaryHeader, EmptyState, Loader, Shimmer } from '@components';
import { ThreedotsIcon, WalletIcon } from '@icons';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@store/useAuthStore';
import { FlatList, RefreshControl } from 'react-native';
import TransactionItem from '../../components/TransactionItem';
import { createStyles } from './styles';
import { useInfiniteSupplierWalletTransactions, useInfiniteEngineerWalletTransactions } from '@hooks';
import { formatFullDateTime } from '@utils';


const ViewStatementScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const user = useAuthStore(state => state.user);
  const isSupplier = user?.role === 'supplier';

  const {
    data: supplierData,
    isLoading: isSupLoading,
    fetchNextPage: fetchNextSup,
    hasNextPage: hasNextSup,
    isFetchingNextPage: isFetchingNextSup,
    refetch: refetchSup,
    isRefetching: isRefetchingSup
  } = useInfiniteSupplierWalletTransactions(10, isSupplier);

  const {
    data: engineerData,
    isLoading: isEngLoading,
    fetchNextPage: fetchNextEng,
    hasNextPage: hasNextEng,
    isFetchingNextPage: isFetchingNextEng,
    refetch: refetchEng,
    isRefetching: isRefetchingEng
  } = useInfiniteEngineerWalletTransactions(10, !isSupplier);

  const isRefetchingCombined = isSupplier ? isRefetchingSup : isRefetchingEng;
  const refetchCombined = isSupplier ? refetchSup : refetchEng;

  const isLoadingCombined = isSupplier ? isSupLoading : isEngLoading;

  const displayedTransactions = useMemo(() => {
    if (isSupplier) {
      const allTx = supplierData?.pages.flatMap((page: any) => page.transactions || []) || [];
      return allTx.map((tx: any) => ({
        id: tx.transactionId || tx._id || tx.id,
        date: formatFullDateTime(tx.date || tx.createdAt),
        fee: tx.grandTotal || tx.amount || 0,
        charges: tx.platformFee || 0,
        net: tx.netEarnings !== undefined ? tx.netEarnings : tx.amount || 0,
        type: tx.type || (tx.amount < 0 ? 'debit' : 'credit'),
        title: tx.description,
        isSupplier: true,
      }));
    }

    const allTx = engineerData?.pages.flatMap((page: any) => page.transactions || []) || [];
    return allTx.map((tx: any) => ({
      id: tx.transactionId || tx._id || tx.id,
      date: formatFullDateTime(tx.date || tx.createdAt),
      fee: tx.grandTotal || tx.amount || 0,
      charges: tx.platformFee || 0,
      net: tx.netEarnings !== undefined ? tx.netEarnings : tx.amount || 0,
      type: tx.type || (tx.amount < 0 ? 'debit' : 'credit'),
      title: tx.description,
      isSupplier: false,
    }));
  }, [supplierData, engineerData, isSupplier]);


  if (isLoadingCombined) {
    return (
      <ScreenWrapper>
        <SecondaryHeader
          title={t('main.wallet.statement.title', 'View Statement')}
          onBack={() => navigation.goBack()}
          rightIcon={<ThreedotsIcon size={20} color={theme.colors.gray600} />}
        />
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 16, gap: 12 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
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
      </ScreenWrapper>
    );
  }

  const loadMore = () => {
    if (isSupplier && hasNextSup && !isFetchingNextSup) {
      fetchNextSup();
    } else if (!isSupplier && hasNextEng && !isFetchingNextEng) {
      fetchNextEng();
    }
  };

  const renderItem = ({ item, index }: any) => (
    <TransactionItem key={index} {...item} isSupplier={isSupplier} />
  );

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title={t('main.wallet.statement.title', 'View Statement')}
        onBack={() => navigation.goBack()}
      />

      <View style={{ flex: 1 }}>
        <View style={[styles.sectionHeader, { paddingHorizontal: 20, paddingTop: 16 }]}>
          <Text variant="medium" size={14} color={theme.colors.gray600}>
            {t('main.wallet.transactionHistory', 'Transaction History')}
          </Text>
        </View>

        <FlatList
          data={displayedTransactions}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderItem}
          contentContainerStyle={[styles.scrollContent, { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 20 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetchingCombined}
              onRefresh={refetchCombined}
              colors={[theme.colors.DeepGreen]}
              tintColor={theme.colors.DeepGreen}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            (isFetchingNextSup || isFetchingNextEng) ? (
              <View style={{ marginVertical: 16 }}>
                <View style={{ backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
                  <Shimmer width={40} height={40} borderRadius={20} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Shimmer width="60%" height={14} borderRadius={4} style={{ marginBottom: 6 }} />
                    <Shimmer width="40%" height={12} borderRadius={4} />
                  </View>
                  <Shimmer width={60} height={16} borderRadius={4} />
                </View>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
              <EmptyState
                icon={<WalletIcon size={48} color={theme.colors.gray300} />}
                title={t('main.wallet.noTransactions', 'No transaction history available')}
              // subtitle={t('main.wallet.noTransactionsDesc', 'Your transactions will appear here once you start earning.')}
              />
            </View>
          }
        />
      </View>
    </ScreenWrapper>
  );
};

export default ViewStatementScreen;

