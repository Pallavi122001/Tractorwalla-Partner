import { FlatList, Image, Alert, RefreshControl, TouchableOpacity } from 'react-native';
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScreenWrapper,
  Button,
  SecondaryHeader,
  Shimmer,
  EmptyState,
  Loader,
} from '@components';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  LocationIcon,
  Tractor2Icon,
  DistanceArrowIcon,
  BagtimerIcon,
  NextIcon,
} from '@assets/icons';
import { createStyles } from '../Home/styles';
import { useEngineerOpenBookings } from '@hooks';
import { useNetworkStore } from '@store/useNetworkStore';
import { DummyUserImage } from '@assets/images';
import { getAbsoluteUrl } from '@utils/urlHelper';

const AllJobsScreen = () => {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const isOffline = useNetworkStore((state) => state.isOffline);

  const [page, setPage] = useState(1);
  const [bookingsList, setBookingsList] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { data: bookingsData, isLoading, isFetching, refetch } = useEngineerOpenBookings(page, 20);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  useFocusEffect(
    React.useCallback(() => {
      setPage(1);
      refetch();
    }, [refetch])
  );



  useEffect(() => {
    if (bookingsData?.bookings) {
      if (page === 1) {
        setBookingsList(bookingsData.bookings);
      } else {
        setBookingsList(prev => {
          const existingIds = prev.map(b => b._id || b.id);
          const newBookings = bookingsData.bookings.filter((b: any) => !existingIds.includes(b._id || b.id));
          return [...prev, ...newBookings];
        });
      }

      const totalPages = bookingsData.pagination?.totalPages || 1;
      if (page >= totalPages || bookingsData.bookings.length === 0) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    }
  }, [bookingsData, page]);

  const loadMoreJobs = () => {
    if (!isFetching && hasMore && !isLoading) {
      setPage(prev => prev + 1);
    }
  };

  const normalizedJobs = useMemo(() => {
    if (bookingsList.length === 0) return [];

    return bookingsList.map((b: any) => {
      const tractorName = b.vehicle?.label ||
        (b.vehicle?.brand?.name ? `${b.vehicle.brand.name} ${b.vehicle.model?.name || ''}` : null) ||
        b.tractor || '';

      const resolvedType = b.serviceTitle || b.serviceBadge || b.categoryName || b.serviceType || b.type || '';
      const serviceName = resolvedType.toLowerCase();
      const isCategory = (b.bookingType || '').toLowerCase() === 'category';

      console.log("DEBUG AllJobs Card:", {
        id: b.id || b._id,
        bookingReference: b.bookingReference,
        bookingType: b.bookingType,
        typeField: b.type,
        serviceTitle: b.serviceTitle,
        resolvedType,
        isCategory,
      });

      const rawCustomerName = b.customer?.name || b.customerName || '';
      const truncatedCustomerName = rawCustomerName.length > 12 ? rawCustomerName.substring(0, 12) + '...' : rawCustomerName;

      const rawDisplayId = b.displayId || b.bookingReference || b.id || b._id || '';
      const displayId = rawDisplayId.length > 12 ? rawDisplayId.substring(0, 5) + '...' + rawDisplayId.substring(rawDisplayId.length - 4) : rawDisplayId;

      return {
        id: b.id || b._id || '',
        displayId: displayId,
        customer: truncatedCustomerName,
        profilePhotoUrl: b.customer?.profilePhotoUrl || null,
        address: b.serviceLocationSummary || b.address || b.customerAddress || '',
        distance: b.distanceText || b.distance || '',
        tractor: tractorName,
        earnings: b.earningsText || (b.earnings ? `₹${b.earnings}` : null) || (b.price ? `₹${b.price}` : ''),
        type: resolvedType,
        bookingType: b.bookingType || b.type || '',
        isCategory,
        tagStyle: styles.tagGeneral,
      };
    });
  }, [bookingsList, styles]);

  return (
    <ScreenWrapper
      withBottomInset={false}
      statusBarColor={theme.colors.DeepGreen}
      barStyle="light-content"
    >
      <SecondaryHeader
        title={t('main.home.allNearbyRequests', 'All Job Requests')}
        titleColor={theme.colors.white}
        backgroundColor={theme.colors.DeepGreen}
        backIconColor={theme.colors.white}
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={normalizedJobs}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.DeepGreen]}
            tintColor={theme.colors.DeepGreen}
          />
        }
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={({ item: job }) => (
          <TouchableOpacity 
            style={styles.jobCard}
            activeOpacity={0.9}
            onPress={() => {
              if (isOffline) {
                Alert.alert(
                  t('common.offline', 'Offline'),
                  t('common.offlineMessage', 'Please check your internet connection to view details.')
                );
                return;
              }
              navigation.navigate('JobRequest', { bookingId: job.id });
            }}
          >
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: theme.colors.blueLight,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 20,
                marginBottom: 12,
                flexDirection: 'row',
                alignItems: 'center'
              }}
            >
              <Text
                size={11}
                color={theme.colors.darkBlue}
                variant="regular"
              >
                {job.type}
              </Text>
            </View>

            <View style={styles.jobMainInfo}>
              {job.profilePhotoUrl ? (
                <Image source={{ uri: getAbsoluteUrl(job.profilePhotoUrl) }} style={styles.customerAvatar} />
              ) : (
                <Image source={DummyUserImage} style={styles.customerAvatar} />
              )}
              <View style={styles.customerDetails}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text variant="medium" size={14} color={theme.colors.textPrimary} style={{ flexShrink: 1, marginRight: 8 }} numberOfLines={1}>{job.customer}</Text>
                  <Text size={10} color={theme.colors.gray400} style={{ flexShrink: 0 }}>{job.displayId}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                  <LocationIcon size={12} color={theme.colors.orangeAccent} />
                  <Text size={12} color={theme.colors.gray500} style={{ marginLeft: 4, flexShrink: 1 }} numberOfLines={1}>
                    {job.address && job.address.length > 30 ? job.address.substring(0, 30) + '...' : job.address}
                  </Text>
                </View>
                <View style={styles.jobMeta}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, marginRight: 8 }}>
                    <Tractor2Icon size={14} color={theme.colors.black} style={{ marginRight: 4 }} />
                    <Text size={11} color={theme.colors.black} variant="bold" numberOfLines={1} style={{ flexShrink: 1 }}>{job.tractor}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                    <DistanceArrowIcon size={14} color={theme.colors.gray500} style={{ marginRight: 4 }} />
                    <Text size={11} color={theme.colors.gray500} numberOfLines={1} style={{ flexShrink: 1 }}>{job.distance}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.earningsRow}>
              <Text size={14} color={theme.colors.gray500}>{t('main.home.earnings', 'Earnings')}</Text>
              <Text variant="medium" size={16} color={theme.colors.successDeep}>{job.earnings}</Text>
            </View>

            <View style={{ width: '100%', marginTop: 12, borderWidth: 1, borderColor: theme.colors.gray200, backgroundColor: theme.colors.white, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 8 }}>
              <Text size={14} variant="medium" color={theme.colors.gray600}>
                {t('common.viewDetails', 'View Details')}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          isLoading ? (
            <View style={{ gap: 12 }}>
              {[1, 2, 3, 4, 5].map((item) => (
                <View key={item} style={[styles.jobCard, { padding: 16, gap: 12 }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Shimmer width={100} height={20} borderRadius={12} />
                    <Shimmer width={60} height={16} borderRadius={8} />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Shimmer width={44} height={44} borderRadius={22} />
                    <View style={{ flex: 1, gap: 6 }}>
                      <Shimmer width="60%" height={16} />
                      <Shimmer width="40%" height={12} />
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                    <Shimmer width="48%" height={36} borderRadius={12} />
                    <Shimmer width="48%" height={36} borderRadius={12} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <EmptyState
              icon={<BagtimerIcon size={64} color={theme.colors.gray300} />}
              title={t('main.home.noNearbyRequests', 'No Nearby Job Requests')}
              subtitle={t('main.home.noNearbyRequestsDesc', 'Active requests will appear here when farmers request service.')}
            />
          )
        }
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: 16, paddingTop: 16 }]}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMoreJobs}
        onEndReachedThreshold={0.2}
        ListFooterComponent={
          isFetching && page > 1 ? (
            <View style={{ paddingVertical: 16 }}>
              <View style={[styles.jobCard, { padding: 16, gap: 12 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Shimmer width={100} height={20} borderRadius={12} />
                  <Shimmer width={60} height={16} borderRadius={8} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Shimmer width={44} height={44} borderRadius={22} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Shimmer width="60%" height={16} />
                    <Shimmer width="40%" height={12} />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  <Shimmer width="48%" height={36} borderRadius={12} />
                  <Shimmer width="48%" height={36} borderRadius={12} />
                </View>
              </View>
            </View>
          ) : null
        }
      />
    </ScreenWrapper>
  );
};

export default AllJobsScreen;

