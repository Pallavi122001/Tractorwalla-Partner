import React, { useState, useMemo } from 'react';
import { FlatList, Image, RefreshControl } from 'react-native';
import { createStyles } from './styles';
import { useTheme } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  TouchableOpacity,
  HistoryFilterBottomSheet,
  EmptyState,
  Loader,
  Shimmer,
} from '@components';
import { FilterIcon, UserIcon, TimeLineIcon } from '@assets/icons';
import { useTranslation } from 'react-i18next';
import { useEngineerJobHistory } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { formatFullDateTime } from '@utils';


const JobHistoryScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedFilterLabel, setSelectedFilterLabel] = useState(t('common.filters.last7Days', 'Last 7 Days'));
  const [selectedFilterValue, setSelectedFilterValue] = useState('last7days');
  const [dateRange, setDateRange] = useState<{ start: Date | null, end: Date | null } | null>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch, isRefetching } = useEngineerJobHistory(10);
  const jobs = data?.pages.flatMap((page) => page.jobs || []) || [];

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
          // Set end date to end of day to include the whole day
          const endDate = new Date(dateRange.end);
          endDate.setHours(23, 59, 59, 999);
          return jobDate >= dateRange.start && jobDate <= endDate;
        }
        default:
          return true;
      }
    });
  }, [jobs, selectedFilterValue, dateRange]);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const renderTransactionItem = ({ item }: { item: any }) => {
    const _id = item.bookingId || item.id || item._id;
    const date = formatFullDateTime(item.completedAt || item.createdAt || item.date) || 'N/A';

    const name = item.customer?.name || item.customerName || item.name || t('common.unknownCustomer', 'Unknown Customer');
    const address = item.serviceLocation?.address || (typeof item.serviceLocation === 'string' ? item.serviceLocation : null) || item.serviceLocationSummary || item.address || item.customerAddress || t('common.addressNotProvided', 'Address not provided');
    const earnings = item.pricing?.grandTotal || item.earnings || item.price || item.totalAmount || 0;
    const shortId = item.bookingReference || item.displayId || (_id ? `ID: ${_id.substring(Math.max(0, _id.length - 6)).toUpperCase()}` : item.id || 'N/A');
    const photoUrl = item.customerProfilePhotoUrl || item.customer?.profilePhotoUrl || item.profilePhotoUrl || null;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('JobHistoryDetail', { jobId: _id })}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <Text size={12} color={theme.colors.gray500} style={{ flexShrink: 1, marginRight: 8 }} numberOfLines={1}>{shortId}</Text>
          <Text size={12} color={theme.colors.gray500} style={{ flexShrink: 0 }}>{date}</Text>
        </View>

        <View style={styles.userInfoRow}>
          <View style={[styles.userImageContainer, photoUrl && { backgroundColor: 'transparent', padding: 0 }]}>
            {photoUrl ? (
              <Image source={{ uri: getAbsoluteUrl(photoUrl) }} style={{ width: 44, height: 44, borderRadius: 22 }} />
            ) : (
              <UserIcon size={30} color={theme.colors.gray400} />
            )}
          </View>
          <View style={styles.userDetails}>
            <Text variant="semiBold" size={15} color={theme.colors.textPrimary} numberOfLines={1}>
              {name}
            </Text>
            <Text size={12} color={theme.colors.gray500} numberOfLines={1}>
              {address}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.earningsRow}>
          <Text size={14} color={theme.colors.textPrimary}>{t('main.profile.netEarnings', 'Paid by Customer')}</Text>
          <Text variant="semiBold" size={16} color={theme.colors.successDeep}>₹{earnings}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title={t('main.profile.jobHistoryHeader')}
        onBack={() => navigation.goBack()}
        renderRight={() => filteredJobs.length > 0 ? (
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

      <View style={styles.container}>
        <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={styles.sectionTitle}>
          {t('main.profile.allTransactions')}
        </Text>

        {isLoading ? (
          <View style={{ gap: 16 }}>
            {[1, 2, 3].map((item) => (
              <View key={item} style={[styles.card, { padding: 12 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                  <Shimmer width={80} height={16} borderRadius={4} />
                  <Shimmer width={70} height={16} borderRadius={4} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                  <Shimmer width={40} height={40} borderRadius={20} />
                  <View style={{ flex: 1, marginLeft: 12, gap: 6 }}>
                    <Shimmer width="50%" height={16} borderRadius={4} />
                    <Shimmer width="80%" height={12} borderRadius={4} />
                  </View>
                </View>
                <View style={styles.divider} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Shimmer width={90} height={16} borderRadius={4} />
                  <Shimmer width={60} height={18} borderRadius={4} />
                </View>
              </View>
            ))}
          </View>
        ) : (
          <FlatList
            data={filteredJobs}
            renderItem={renderTransactionItem}
            keyExtractor={(item, index) => item.bookingId || item.id || item._id || String(index)}
            contentContainerStyle={filteredJobs.length === 0 ? { flexGrow: 1, justifyContent: 'center' } : styles.listContent}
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
                <View style={{ paddingVertical: 10 }}>
                  <View style={[styles.card, { padding: 12 }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                      <Shimmer width={80} height={16} borderRadius={4} />
                      <Shimmer width={70} height={16} borderRadius={4} />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                      <Shimmer width={40} height={40} borderRadius={20} />
                      <View style={{ flex: 1, marginLeft: 12, gap: 6 }}>
                        <Shimmer width="50%" height={16} borderRadius={4} />
                        <Shimmer width="80%" height={12} borderRadius={4} />
                      </View>
                    </View>
                    <View style={styles.divider} />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Shimmer width={90} height={16} borderRadius={4} />
                      <Shimmer width={60} height={18} borderRadius={4} />
                    </View>
                  </View>
                </View>
              ) : null
            }
            ListEmptyComponent={
              <EmptyState
                icon={<TimeLineIcon size={64} color={theme.colors.gray300} />}
                title={t('main.profile.noJobHistory', 'No Job History')}
                subtitle={t('main.profile.noJobHistoryDesc', 'Your completed jobs will appear here.')}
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

export default JobHistoryScreen;
