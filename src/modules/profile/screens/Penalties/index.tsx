import React, { useState, useMemo, useCallback } from 'react';
import { FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  HistoryFilterBottomSheet,
  EmptyState,
} from '@components';
import { createStyles } from './styles';
import { ReportIcon, ChevronArrowIcon, WarningIcon } from '@assets/icons';
import { useAuthStore } from '@store/useAuthStore';
import { useInfiniteSupplierPenalties, useInfiniteEngineerPenalties } from '@hooks';
import { formatFullDateTime, formatDate } from '@utils';


const PenaltiesScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedFilterLabel, setSelectedFilterLabel] = useState(t('common.filters.last7Days', 'Last 7 Days'));
  const [selectedFilterValue, setSelectedFilterValue] = useState('last7days');

  const [dateParams, setDateParams] = useState<{ startDate?: string; endDate?: string }>(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);
    
    const toDateString = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    return {
      startDate: toDateString(start),
      endDate: toDateString(end),
    };
  });

  const user = useAuthStore(state => state.user);
  const isSupplier = user?.role?.toLowerCase() === 'supplier';

  const limit = 10;


  const supplierQuery = useInfiniteSupplierPenalties({ ...dateParams, limit }, isSupplier);
  const engineerQuery = useInfiniteEngineerPenalties({ ...dateParams, limit }, !isSupplier);

  const activeQuery = isSupplier ? supplierQuery : engineerQuery;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch, isRefetching } = activeQuery;

  const penaltiesData = useMemo(() => {
    return data?.pages.flatMap((page) => page.penalties || page.data || []) || [];
  }, [data]);

  const totalDeduction = useMemo(() => {
    if (data?.pages?.[0]?.totalDeduction !== undefined) {
      return data.pages[0].totalDeduction;
    }
    return penaltiesData.reduce((sum, item) => sum + (item.amount || 0), 0);
  }, [data, penaltiesData]);

  const handleDateApply = useCallback((filterLabel: string, range?: { start: Date | null, end: Date | null }, filterValue?: string) => {
    setSelectedFilterLabel(filterLabel);

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let start: Date | undefined;
    let end: Date | undefined;

    switch (filterValue) {
      case 'last7days': {
        start = new Date(today);
        start.setDate(today.getDate() - 7);
        end = new Date();
        break;
      }
      case 'last30days': {
        start = new Date(today);
        start.setDate(today.getDate() - 30);
        end = new Date();
        break;
      }
      case 'thisMonth': {
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date();
        break;
      }
      case 'lastMonth': {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        end.setHours(23, 59, 59, 999);
        break;
      }
      case 'dateRange': {
        if (range?.start && range?.end) {
          start = range.start;
          end = new Date(range.end);
          end.setHours(23, 59, 59, 999);
        }
        break;
      }
      default:
        break;
    }

    const toDateString = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    setDateParams({
      startDate: start ? toDateString(start) : undefined,
      endDate: end ? toDateString(end) : undefined,
    });
  }, []);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };



  const renderItem = ({ item }: { item: any }) => {
    const displayTitle = item.title || item.reason || '';
    const displaySubtitle = item.description || item.subtitle || '';

    return (
      <View style={styles.penaltyCard}>
        <View style={styles.iconContainer}>
          <WarningIcon size={14} color={theme.colors.amber} />
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.title}>{displayTitle}</Text>
          <Text style={styles.subtitle}>{displaySubtitle}</Text>
        </View>

        <View style={styles.amountContainer}>
          <Text style={styles.amount}>-₹{item.amount}</Text>
          <Text style={styles.date}>
            {formatDate(item.date || item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <SecondaryHeader
          title={t('main.profile.penalties.header', 'Total Penalties')}
          onBack={() => navigation.goBack()}
        />

        <View style={[styles.innerContent, { flex: 1 }]}>
          {(isLoading || penaltiesData.length > 0) && (
            <View style={styles.filterRow}>
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => setFilterVisible(true)}
              >
                <Text style={styles.filterText}>{selectedFilterLabel}</Text>
                <ChevronArrowIcon size={12} color={theme.colors.textPrimary} style={{ transform: [{ rotate: '90deg' }] }} />
              </TouchableOpacity>

              <Text style={styles.totalDeductionText}>
                {t('main.profile.penalties.totalDeduction', 'Total Deduction')}: <Text style={styles.totalAmount}>₹{totalDeduction}</Text>
              </Text>
            </View>
          )}

          {isLoading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
          ) : (
            <FlatList
              data={penaltiesData}
              keyExtractor={(item, index) => item.transactionId || item.id || item._id || String(index)}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
              refreshControl={
                <RefreshControl
                  refreshing={isRefetching}
                  onRefresh={refetch}
                  colors={[theme.colors.DeepGreen]}
                  tintColor={theme.colors.DeepGreen}
                />
              }
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={
                <EmptyState
                  icon={<ReportIcon size={64} color={theme.colors.gray300} />}
                  title={t('main.profile.penalties.noPenalties', 'No Penalties')}
                // subtitle={t('main.profile.penalties.noPenaltiesDesc', 'You have no penalties for the selected date range.')}
                />
              }
              ListFooterComponent={
                isFetchingNextPage ? (
                  <View style={{ paddingVertical: 10 }}>
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                  </View>
                ) : null
              }
              onRefresh={refetch}
              refreshing={isLoading}
            />
          )}
        </View>
      </View>

      <HistoryFilterBottomSheet
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        selectedFilter={selectedFilterLabel}
        onSelect={handleDateApply}
      />
    </ScreenWrapper>
  );
};

export default PenaltiesScreen;
