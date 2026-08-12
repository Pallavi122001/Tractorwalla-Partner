import React, { useState, useMemo } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useTheme, useThemedStyles } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  TouchableOpacity,
  SearchInput,
  EmptyState,
  HistoryFilterBottomSheet,
  Shimmer,
} from '@components';
import { DocumentIcon, FilterIcon } from '@assets/icons';
import { createStyles } from './styles';
import OrderItem from './components/OrderItem';
import { useTranslation } from 'react-i18next';
import { useSupplierJobHistory } from '@hooks';

const OrderHistoryScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);

  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedFilterLabel, setSelectedFilterLabel] = useState(t('common.filters.last7Days', 'Last 7 Days'));
  const [selectedFilterValue, setSelectedFilterValue] = useState('last7days');
  const [dateRange, setDateRange] = useState<{ start: Date | null, end: Date | null } | null>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch, isRefetching } = useSupplierJobHistory('', 10);
  const jobs = data?.pages.flatMap((page) => page.jobs || []) || [];

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const filteredJobs = useMemo(() => {
    if (!jobs || jobs.length === 0) return [];

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return jobs.filter((job) => {
      const jobDateStr = job.completedAt || job.createdAt || job.date;
      if (!jobDateStr) return true;

      const jobDate = new Date(jobDateStr);

      switch (selectedFilterValue) {
        case 'last7days': {
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(today.getDate() - 7);
          return jobDate >= sevenDaysAgo;
        }
        case 'last30days': {
          const thirtyDaysAgo = new Date(today);
          thirtyDaysAgo.setDate(today.getDate() - 30);
          return jobDate >= thirtyDaysAgo;
        }
        case 'thisMonth': {
          return jobDate.getMonth() === today.getMonth() && jobDate.getFullYear() === today.getFullYear();
        }
        case 'lastMonth': {
          const lastMonth = new Date(today);
          lastMonth.setMonth(today.getMonth() - 1);
          return jobDate.getMonth() === lastMonth.getMonth() && jobDate.getFullYear() === lastMonth.getFullYear();
        }
        case 'dateRange': {
          if (!dateRange || !dateRange.start || !dateRange.end) return true;
          const endDate = new Date(dateRange.end);
          endDate.setHours(23, 59, 59, 999);
          return jobDate >= dateRange.start && jobDate <= endDate;
        }
        default:
          return true;
      }
    });
  }, [jobs, selectedFilterValue, dateRange]);

  const mappedOrders = useMemo(() => {
    return filteredJobs.map((job: any) => ({
      id: job.requestId || job._id || job.id || job.partBookingReference || job.bookingReference,
      displayId: job.partBookingReference || job.bookingReference || job.displayId || job.requestId || job._id || job.id,
      userName: job.customerName || job.customer?.name || t('common.unknownCustomer', 'Unknown Customer'),
      distance: job.distance || job.serviceLocationSummary || null,
      status: job.status || t('common.unknown', 'Unknown'),
      brandLogo: job.vehicle?.brandLogo || job.vehicle?.brandLogoUrl || job.brandLogoUrl || null,
      tractorModel: job.vehicleName || job.vehicle?.name || job.tractorModel || t('common.modelNa', 'Model N/A'),
      avatar: job.customerProfilePhotoUrl || job.customer?.profilePhotoUrl || job.customer?.profilePhoto || job.customer?.image || job.customerImage || null,
      itemsCount: job.itemsCount || (job.items ? job.items.length : 0),
      parts: (job.items || job.inventory?.parts || job.parts || []).map((p: any) => ({
        name: p.name || p.title || p.productName,
        qty: p.quantity || p.qty || 1,
        price: p.sellingPrice || p.price || p.total || 0,
      })),
      totalAmount: job.pricing?.totalAmount || job.totalAmount || job.earnings || job.price || 0,
      completedOn: job.completedAt
        ? new Date(job.completedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : job.createdAt
          ? new Date(job.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
          : 'N/A',
    }));
  }, [filteredJobs]);

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <SecondaryHeader
          title={t('orderFlow.orderHistory', 'Order History')}
          onBack={() => navigation.goBack()}
          renderRight={() => mappedOrders.length > 0 ? (
            <TouchableOpacity
              style={styles.filterBtn}
              onPress={() => setFilterVisible(true)}
            >
              <FilterIcon size={16} color={theme.colors.textPrimary} />
              <Text size={14} style={styles.filterText}>{selectedFilterLabel}</Text>
              <Text size={12}>▼</Text>
            </TouchableOpacity>
          ) : null}
        />

        {isLoading ? (
          <View style={{ padding: 16, gap: 16 }}>
            {[1, 2, 3, 4].map((item) => (
              <View key={item} style={{ backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                  <Shimmer width={100} height={16} borderRadius={4} />
                  <Shimmer width={80} height={20} borderRadius={10} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                  <Shimmer width={40} height={40} borderRadius={20} />
                  <View style={{ flex: 1, marginLeft: 12, gap: 6 }}>
                    <Shimmer width="60%" height={16} borderRadius={4} />
                    <Shimmer width="80%" height={12} borderRadius={4} />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Shimmer width={120} height={16} borderRadius={4} />
                  <Shimmer width={80} height={18} borderRadius={4} />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <FlatList
            data={mappedOrders}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => navigation.navigate('OrderHistoryDetail', { jobId: item.id })}
                activeOpacity={0.8}
              >
                <OrderItem item={item} theme={theme} styles={styles} />
              </TouchableOpacity>
            )}
            contentContainerStyle={mappedOrders.length === 0 ? { flexGrow: 1, justifyContent: 'center' } : styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                colors={[theme.colors.DeepGreen]}
              />
            }
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              isFetchingNextPage ? (
                <View style={{ paddingVertical: 10, paddingHorizontal: 16 }}>
                  <View style={{ backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                      <Shimmer width={100} height={16} borderRadius={4} />
                      <Shimmer width={80} height={20} borderRadius={10} />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                      <Shimmer width={40} height={40} borderRadius={20} />
                      <View style={{ flex: 1, marginLeft: 12, gap: 6 }}>
                        <Shimmer width="60%" height={16} borderRadius={4} />
                        <Shimmer width="80%" height={12} borderRadius={4} />
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Shimmer width={120} height={16} borderRadius={4} />
                      <Shimmer width={80} height={18} borderRadius={4} />
                    </View>
                  </View>
                </View>
              ) : null
            }
            ListEmptyComponent={
              <EmptyState
                icon={<DocumentIcon size={64} color={theme.colors.gray300} />}
                title={t('orderHistory.noOrders', 'No orders found.')}
              // subtitle={t('orderHistory.noOrdersDesc', 'Your completed orders will appear here.')}
              />
            }
          />
        )}
      </View>

      <HistoryFilterBottomSheet
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        selectedFilter={selectedFilterLabel}
        onSelect={(filterLabel, range, filterValue) => {
          setSelectedFilterLabel(filterLabel);
          if (filterValue) setSelectedFilterValue(filterValue);
          if (range) setDateRange(range);
        }}
      />
    </ScreenWrapper>
  );
};

export default OrderHistoryScreen;
