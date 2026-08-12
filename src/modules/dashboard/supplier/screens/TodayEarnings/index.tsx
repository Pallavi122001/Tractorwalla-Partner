import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useTheme, useThemedStyles } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  EmptyState,
  Loader,
  TouchableOpacity,
  Shimmer
} from '@components';
import { DocumentIcon } from '@assets/icons';
import { createStyles } from './styles';
import { useTranslation } from 'react-i18next';
import { useSupplierTodayPartsOrders, useSupplierDashboardSummary } from '@hooks';
import { formatFullDateTime } from '@utils';
import OrderItem from '../../../../profile/screens/OrderHistory/components/OrderItem';


const SupplierTodayEarnings = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  const [refreshing, setRefreshing] = useState(false);

  const { data: dashboardSummaryData, isLoading: isLoadingSummary } = useSupplierDashboardSummary();
  const summary = dashboardSummaryData?.summary || dashboardSummaryData?.result || dashboardSummaryData;
  const totalEarningsToday = summary?.totalEarningsToday || summary?.todayEarnings || 0;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch } = useSupplierTodayPartsOrders(10);
  const jobs = data?.pages.flatMap((page) => [
    ...(page.requests || []),
    ...(page.completedOrders || [])
  ]) || [];

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const mappedOrders = useMemo(() => {
    return jobs.map((job: any) => ({
      id: job.requestId || job.partRequestId || job._id || job.id || job.bookingId || job.partBookingReference,
      displayId: job.partBookingReference || job.bookingReference || job.displayId || job.requestId || job._id || job.id,
      userName: job.customerName || job.customer?.name || job.engineerName || t('common.unknownCustomer', 'Unknown Customer'),
      distance: job.distance || job.serviceLocation || job.serviceLocationSummary || null,
      status: job.status || t('common.unknown', 'Unknown'),
      tractorModel: job.vehicle?.model || job.vehicle?.name || job.vehicleName || job.tractorModel || t('common.modelNa', 'Model N/A'),
      avatar: job.customerProfilePhotoUrl || job.customer?.profilePhotoUrl || job.customerProfilePhoto || null,
      brandLogo: job.vehicle?.brandLogoUrl || job.brandLogoUrl || null,
      itemsCount: job.itemsCount || job.items?.length || 0,
      parts: (job.inventory?.parts || job.parts || job.items || []).map((p: any) => ({
        name: p.name || p.title || p.productName,
        qty: p.qty || p.quantity,
        price: p.price,
      })),
      totalAmount: job.earnings || job.pricing?.totalAmount || job.totalAmount || job.price || 0,
      completedOn: formatFullDateTime(job.completedAt || job.createdAt) || 'N/A',
      bookingRef: job.bookingReference || job.partBookingReference || '',

      serviceTitle: job.serviceTitle || '',
      serviceLocation: job.serviceLocation || job.serviceLocationSummary || ''
    }));
  }, [jobs, t]);

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <SecondaryHeader
          title={t('main.home.earningsToday', 'Earnings Today')}
          onBack={() => navigation.goBack()}
        />

        {!isLoadingSummary && (
          <View style={{ marginHorizontal: 16, marginBottom: 16, padding: 16, backgroundColor: theme.colors.lightgreen, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 14, fontFamily: theme.fontfamily.poppinsMedium, color: theme.colors.brandGreen }}>
              {t('common.totalAmount', 'Total amount')}
            </Text>
            <Text style={{ fontSize: 18, fontFamily: theme.fontfamily.poppinsBold, color: theme.colors.brandGreen }}>
              ₹{Number(totalEarningsToday).toLocaleString('en-IN')}
            </Text>
          </View>
        )}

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
                activeOpacity={0.8}
              >
                <OrderItem item={item} theme={theme} styles={styles} />
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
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
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.DeepGreen]} tintColor={theme.colors.DeepGreen} />
            }
            ListEmptyComponent={
              <EmptyState
                icon={<DocumentIcon size={64} color={theme.colors.gray300} />}
                title={t('main.home.noEarningsToday', 'No earnings today.')}
              />
            }
          />
        )}
      </View>
    </ScreenWrapper>
  );
};

export default SupplierTodayEarnings;
