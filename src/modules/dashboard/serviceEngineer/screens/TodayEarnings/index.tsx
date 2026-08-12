import React, { useCallback } from 'react';
import { ScrollView, Image, RefreshControl } from 'react-native';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  Shimmer,
  EmptyState,
} from '@components';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  LocationIcon,
  EmergencybellIcon,
  Tractor2Icon,
  DistanceArrowIcon,
  BagtimerIcon,
} from '@assets/icons';
import { createStyles } from './styles';
import { DummyUserImage } from '@assets/images';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { formatFullDateTime } from '@utils';
import { useEngineerTodayCompletedJobs, useEngineerTodayEarningsSummary } from '@hooks';


const TodayEarningsScreen = () => {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const { data: earningsSummaryData, isLoading: isLoadingSummary, refetch: refetchSummary, isRefetching: isRefetchingSummary } = useEngineerTodayEarningsSummary();
  const summary = earningsSummaryData?.summary || earningsSummaryData?.result || earningsSummaryData;
  const totalEarningsToday = summary?.totalEarningsToday || 0;

  const { data: completedJobsData, isLoading: isLoadingJobs, refetch: refetchJobs, isRefetching: isRefetchingJobs } = useEngineerTodayCompletedJobs();
  const isRefetching = isRefetchingSummary || isRefetchingJobs;

  const handleRefresh = useCallback(() => {
    refetchSummary();
    refetchJobs();
  }, [refetchSummary, refetchJobs]);
  const rawJobs = completedJobsData?.jobs || completedJobsData?.result || (Array.isArray(completedJobsData) ? completedJobsData : []);

  const earnedJobs = rawJobs.map((job: any) => {
    const tractorName = job.vehicle?.model ||
      job.vehicle?.label ||
      (job.vehicle?.brand?.name ? `${job.vehicle.brand.name} ${job.vehicle.model?.name || ''}` : null) ||
      job.tractor || job.vehicleName || '';

    const rawCustomerName = job.customerName || job.customer?.name || '';
    const rawDisplayId = job.bookingReference || job.displayId || job.bookingId || job.id || job._id || '';

    const formattedTimestamp = formatFullDateTime(job.completedAt || job.createdAt);



    return {
      id: rawDisplayId,
      customer: rawCustomerName,
      profilePhotoUrl: job.customerProfilePhotoUrl || job.customer?.profilePhotoUrl || job.customerProfilePhoto || null,
      address: job.serviceLocation || job.serviceLocationSummary || job.address || job.customerAddress || '',
      distance: job.distanceText || job.distance || '',
      tractor: tractorName,
      earnings: job.earningsText || (job.earnings ? `₹${job.earnings}` : ''),
      timestamp: formattedTimestamp,
    };
  });

  return (
    <ScreenWrapper
      withBottomInset={false}
    >
      <SecondaryHeader
        title={t('main.home.todayEarningsTitle', 'Today Earnings')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            colors={[theme.colors.DeepGreen]}
            tintColor={theme.colors.DeepGreen}
          />
        }
      >
        {isLoadingSummary ? (
          <View style={{ marginBottom: 16 }}>
            <Shimmer width="100%" height={50} borderRadius={12} />
          </View>
        ) : (earnedJobs.length > 0 || isLoadingJobs) ? (
          <View style={styles.summaryBanner}>
            <Text style={styles.summaryLabel}>{t('main.home.totalAmount', 'Total amount')}</Text>
            <Text style={styles.summaryValue}>₹{totalEarningsToday}</Text>
          </View>
        ) : null}

        {isLoadingJobs ? (
          <View style={{ gap: 12 }}>
            {[1, 2, 3].map((item) => (
              <View key={item} style={[styles.jobCard, { padding: 16, gap: 12 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Shimmer width={44} height={44} borderRadius={22} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Shimmer width="60%" height={16} />
                    <Shimmer width="40%" height={12} />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  <Shimmer width="30%" height={16} />
                  <Shimmer width="20%" height={20} />
                </View>
              </View>
            ))}
          </View>
        ) : earnedJobs.length === 0 ? (
          <View style={{ marginTop: 40 }}>
            <EmptyState
              icon={<BagtimerIcon size={64} color={theme.colors.gray300} />}
              title={t('main.home.noJobsToday', 'No Jobs Today')}
              subtitle={t('main.home.noJobsTodayDesc', 'You haven\'t completed any jobs today yet.')}
            />
          </View>
        ) : (
          earnedJobs.map((job: any, index: number) => (
            <View key={index} style={styles.jobCard}>
              <View style={styles.jobMainInfo}>
                {job.profilePhotoUrl ? (
                  <Image source={{ uri: getAbsoluteUrl(job.profilePhotoUrl) }} style={styles.customerAvatar} />
                ) : (
                  <Image source={DummyUserImage} style={styles.customerAvatar} />
                )}
                <View style={styles.customerDetails}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text variant="medium" style={[styles.customerName, { flexShrink: 1, marginRight: 8 }]} numberOfLines={1}>
                      {job.customer}
                    </Text>
                    <Text style={[styles.customerId, { flexShrink: 0 }]}>{job.id}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <LocationIcon size={12} color={theme.colors.orangeAccent || '#FFA500'} />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {job.address}
                    </Text>
                  </View>
                  <View style={styles.jobMeta}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Tractor2Icon size={14} color={theme.colors.black} />
                      <Text style={styles.tractorText}>{job.tractor}</Text>
                    </View>
                    {job.distance ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <DistanceArrowIcon size={14} color={theme.colors.gray500} />
                        <Text style={styles.distanceText}>{job.distance}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>

              <View style={styles.earningsRow}>
                {job.timestamp ? (
                  <Text style={styles.earningsLabel}>{job.timestamp}</Text>
                ) : (
                  <Text style={styles.earningsLabel}>{t('main.home.earnings', 'Earnings')}</Text>
                )}
                <Text variant="medium" style={styles.earningsAmount}>
                  {job.earnings}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};

export default TodayEarningsScreen;
