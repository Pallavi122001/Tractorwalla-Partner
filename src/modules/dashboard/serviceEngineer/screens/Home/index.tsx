import { ScrollView, Switch, Image, ImageBackground, Alert, RefreshControl, useWindowDimensions, Linking } from 'react-native'
import React, { useState, useEffect, useMemo } from 'react'
import {
  View,
  TouchableOpacity,
  Text,
  ScreenWrapper,
  Button,
  Shimmer,
  EmptyState,
  HowItWorksSection,
} from '@components';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  BellIcon,
  LangauageIcon,
  LocationIcon,
  ServiceIconIcon,
  ChevronArrowIcon,
  BagtimerIcon,
  RupeeIcon,
  Tractor2Icon,
  DistanceArrowIcon,
  NextIcon,
  BookingIcon,
} from '@assets/icons';
import { useAuthStore } from '@store/useAuthStore';
import { useNetworkStore } from '@store/useNetworkStore';

import { createStyles } from './styles';
import { useCatalogBrands, useEngineerOpenBookings, useToggleEngineerOnlineStatus, useHomeActiveBooking, useEngineerBookingParts, useEngineerTodayDashboardSummary, useEngineerHomeAdvertisements, useUnreadNotificationCount } from '@hooks';
import { ImageFalbackImage, DummyUserImage } from '@assets/images';

import { getAbsoluteUrl, handleBannerNavigation } from '@utils/urlHelper';


const BannerImageItem = ({
  banner,
  bannerWidth,
  bannerHeight,
  cardStyle,
  imageStyle,
  ctaOverlayStyle,
  ctaTextStyle,
  onPress,
}: {
  banner: any;
  bannerWidth: number;
  bannerHeight: number;
  cardStyle: any;
  imageStyle: any;
  ctaOverlayStyle: any;
  ctaTextStyle: any;
  onPress: () => void;
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[cardStyle, { width: bannerWidth, height: bannerHeight, overflow: 'hidden' }]}
    >
      {!imageLoaded && (
        <Shimmer
          width={bannerWidth}
          height={bannerHeight}
          borderRadius={16}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
      )}
      <Image
        source={{ uri: banner.imageUrl }}
        style={imageStyle}
        resizeMode="stretch"
        onLoad={() => setImageLoaded(true)}
      />
      {imageLoaded && banner.ctaLabel ? (
        <View style={ctaOverlayStyle}>
          <Text style={ctaTextStyle}>
            {banner.ctaLabel.includes('▶') ? banner.ctaLabel : `${banner.ctaLabel} ▶`}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const ServiceEngineerHome = () => {

  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const isOffline = useNetworkStore((state) => state.isOffline);
  const { data: homeAdsResponse, isLoading: isLoadingHomeAds, isPending: isPendingHomeAds, isFetching: isFetchingHomeAds, refetch: refetchHomeAds } = useEngineerHomeAdvertisements();
  const isBannersLoading = isLoadingHomeAds || isPendingHomeAds || (!homeAdsResponse && isFetchingHomeAds);
  const { data: activeBookingData, refetch: refetchActiveBooking } = useHomeActiveBooking();
  const activeBooking = !isOffline ? (activeBookingData?.booking || activeBookingData?.result || (activeBookingData?.ok && (activeBookingData?.id || activeBookingData?._id) ? activeBookingData : null)) : null;


  const activeBookingId = activeBooking?.id || activeBooking?._id;
  const { data: activeBookingParts } = useEngineerBookingParts(activeBookingId, !!activeBookingId);
  const activeBookingPartsAdded = useMemo(() => {
    if (!activeBookingParts) return false;
    const items = activeBookingParts?.partRequest?.items || activeBookingParts?.parts || activeBookingParts?.result || (Array.isArray(activeBookingParts) ? activeBookingParts : []);
    return items.length > 0;
  }, [activeBookingParts]);

  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const [activeBanner, setActiveBanner] = useState(0);
  const [activeBottomBanner, setActiveBottomBanner] = useState(0);

  const handleScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const viewSize = event.nativeEvent.layoutMeasurement.width;
    if (viewSize <= 0) return;
    const activeIndex = Math.floor((contentOffset + 10) / viewSize);
    setActiveBanner(activeIndex);
  };

  const handleBottomScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    if (slideSize <= 0) return;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    setActiveBottomBanner(Math.round(index));
  };



  const topBanners = useMemo(() => {
    const ads = homeAdsResponse?.advertisements || homeAdsResponse?.banners || [];
    return ads.filter((ad: any) => ad.placement === 'top_banner').sort((a: any, b: any) => a.sortOrder - b.sortOrder);
  }, [homeAdsResponse]);

  const bottomBannersData = useMemo(() => {
    if (homeAdsResponse?.ok && homeAdsResponse.advertisements) {
      const bottomBanners = homeAdsResponse.advertisements.filter((ad: any) => ad.placement === 'bottom_banner');
      return bottomBanners.map((ad: any) => ({
        id: ad.id,
        imageUrl: getAbsoluteUrl(ad.imageUrl),
        ctaLabel: ad.ctaLabel,
        ctaLinkUrl: ad.ctaLinkUrl || ad.linkUrl || ad.targetUrl || ad.url,
      }));
    }
    return [];
  }, [homeAdsResponse]);

  const bannerData = useMemo(() => {
    if (topBanners.length > 0) {
      return topBanners.map((ad: any) => ({
        id: ad.id,
        imageUrl: getAbsoluteUrl(ad.imageUrl),
        ctaLabel: ad.ctaLabel,
        ctaLinkUrl: ad.ctaLinkUrl || ad.linkUrl || ad.targetUrl || ad.url,
      }));
    }
    return [];
  }, [topBanners]);
  const displayAvailability = user?.personalDetails?.availabilityStatus || user?.overview?.availabilityStatus || user?.availabilityStatus || (user?.isOnline ? 'available' : 'not_available');
  const [isOnline, setIsOnline] = useState(displayAvailability === 'available');

  useEffect(() => {
    if (displayAvailability !== undefined) {
      setIsOnline(displayAvailability === 'available');
    }
  }, [displayAvailability]);

  const toggleEngineerOnline = useToggleEngineerOnlineStatus();

  const handleToggleOnline = (value: boolean) => {
    setIsOnline(value);
    const originalUser = user;
    const updatedAvailability = value ? 'available' : 'not_available';

    if (user) {
      const updatedUser = {
        ...user,
        availabilityStatus: updatedAvailability,
        overview: {
          ...user.overview,
          availabilityStatus: updatedAvailability,
          isOnline: value,
        },
        personalDetails: {
          ...user.personalDetails,
          availabilityStatus: updatedAvailability,
        },
        isOnline: value,
      };
      updateUser(updatedUser);
    }

    toggleEngineerOnline.mutate({
      isOnline: value,
      availabilityStatus: updatedAvailability,
    }, {
      onError: () => {
        setIsOnline(!value);
        if (originalUser) {
          updateUser(originalUser);
        }
      }
    });
  };
  const { data: brandsData } = useCatalogBrands();
  const brands = brandsData?.brands || [];
  const [refreshing, setRefreshing] = useState(false);

  const { data: bookingsData, isLoading, refetch } = useEngineerOpenBookings(1, 3);
  const bookingsList = bookingsData?.bookings || [];

  const { data: dashboardSummaryData, refetch: refetchSummary, isLoading: isLoadingSummary } = useEngineerTodayDashboardSummary();

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refetch(),
      refetchActiveBooking(),
      refetchSummary(),
      refetchHomeAds()
    ]);
    setRefreshing(false);
  }, [refetch, refetchActiveBooking, refetchSummary, refetchHomeAds]);

  useFocusEffect(
    React.useCallback(() => {
      refetch();
      refetchActiveBooking();
      refetchSummary();
      refetchHomeAds();
    }, [refetch, refetchActiveBooking, refetchSummary, refetchHomeAds])
  );



  const summary = dashboardSummaryData?.summary || dashboardSummaryData?.result || dashboardSummaryData;
  const todayJobsCount = summary?.todayJobsCompleted || summary?.todayCompletedJobs || 0;
  const totalEarningsToday = summary?.totalEarningsToday || summary?.earningsToday || 0;
  const formattedEarnings = Number(totalEarningsToday).toLocaleString('en-IN');

  const stats = [
    { label: t('main.home.todayJobs', "Today's Jobs"), value: `${todayJobsCount} Jobs`, Icon: BookingIcon, color: theme.colors.AzureBlue, iconColor: theme.colors.white, screen: 'TodayJobs' },
    { label: t('main.home.earningsToday', "Today Earnings"), value: `₹ ${formattedEarnings}`, Icon: RupeeIcon, color: theme.colors.greenSuccess, iconColor: theme.colors.white, screen: 'TodayEarnings' },
  ];

  const normalizedJobs = useMemo(() => {
    if (bookingsList.length === 0) return [];

    return bookingsList.map((b: any) => {
      const tractorName = b.vehicle?.label ||
        (b.vehicle?.brand?.name ? `${b.vehicle.brand.name} ${b.vehicle.model?.name || ''}` : null) ||
        b.tractor || '';

      const resolvedType = b.serviceTitle || b.serviceBadge || b.categoryName || b.serviceType || b.type || '';
      const isCategory = (b.bookingType || '').toLowerCase() === 'category';

      console.log("DEBUG Home Card:", {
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

  const { data: unreadCount = 0 } = useUnreadNotificationCount();

  return (
    <ScreenWrapper
      withBottomInset={false}
      statusBarColor={theme.colors.DeepGreen}
      barStyle="light-content"
    >
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <Text variant="semiBold" size={16} color={theme.colors.white} numberOfLines={1} style={{ flex: 1, marginRight: 8 }}>
            {t('main.home.hello', { name: user?.name ? user.name.trim().split(' ')[0] : 'Partner' })}
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconCircle} onPress={() => navigation.navigate('NotificationScreen')}>
              <BellIcon size={18} color={theme.colors.white} />
              {unreadCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>
                    {unreadCount > 50 ? '50+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconCircle} onPress={() => navigation.navigate('ChooseLanguage')}>
              <LangauageIcon size={20} color={theme.colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </View>



      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: activeBooking ? 110 : 20 }]}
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
        <View style={styles.section}>
          <View style={[styles.card, styles.onlineCard]}>
            <View style={styles.wrenchCircle}>
              <ServiceIconIcon size={15} color={theme.colors.golden} />
            </View>
            <View style={styles.onlineInfo}>
              <Text variant="semiBold" size={13} color={theme.colors.textPrimary}>
                {t('main.home.goOnline', 'Go Online to Receive Requests')}
              </Text>
              <Text size={10} color={theme.colors.gray500} style={{ marginTop: 2 }}>
                {t('main.home.onlineDesc', 'Turn on to receive nearby tractor service jobs from farmers.')}
              </Text>
            </View>
            <Switch
              value={isOnline}
              onValueChange={handleToggleOnline}
              trackColor={{ false: theme.colors.gray300, true: theme.colors.successDeep }}
              thumbColor={theme.colors.white}
              disabled={toggleEngineerOnline.isPending}
            />
          </View>
        </View>

        {isBannersLoading ? (
          <View style={styles.bannerCarouselContainer}>
            <View style={[styles.topBannerCard, { width: SCREEN_WIDTH - 32, height: (SCREEN_WIDTH - 32) / 2.25, backgroundColor: theme.colors.gray100, overflow: 'hidden' }]}>
              <Shimmer width={SCREEN_WIDTH - 32} height={(SCREEN_WIDTH - 32) / 2.25} borderRadius={16} />
            </View>
          </View>
        ) : bannerData.length > 0 ? (
          <View style={styles.bannerCarouselContainer}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              style={[styles.bannerScrollView, { width: SCREEN_WIDTH }]}
            >
              {bannerData.map((banner: any, index: number) => {
                const bannerWidth = SCREEN_WIDTH - 32;
                const bannerHeight = bannerWidth / 2.25;
                return (
                  <View key={banner.id || index} style={{ width: SCREEN_WIDTH, alignItems: 'center' }}>
                    <BannerImageItem
                      banner={banner}
                      bannerWidth={bannerWidth}
                      bannerHeight={bannerHeight}
                      cardStyle={styles.topBannerCard}
                      imageStyle={styles.bannerImage}
                      ctaOverlayStyle={styles.ctaButtonOverlay}
                      ctaTextStyle={styles.ctaButtonText}
                      onPress={() => handleBannerNavigation(banner.ctaLinkUrl, navigation)}
                    />
                  </View>
                );
              })}
            </ScrollView>

            {/* Carousel Pagination Dots */}
            {bannerData.length > 1 && (
              <View style={styles.carouselDotsRow}>
                {bannerData.map((_: any, index: number) => (
                  <View
                    key={index}
                    style={[
                      styles.carouselDot,
                      activeBanner === index && styles.carouselActiveDot,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}

        <Text variant="medium" size={14} color={theme.colors.textPrimary} style={styles.statsLabel}>
          {t('main.home.performanceToday', 'Your Performance Today')}
        </Text>

        {isLoadingSummary ? (
          <View style={styles.statsContainer}>
            {[1, 2].map((item) => (
              <View key={item} style={[styles.statBox, { alignItems: 'center', justifyContent: 'center', paddingVertical: 16 }]}>
                <Shimmer width={32} height={32} borderRadius={16} style={{ marginBottom: 8 }} />
                <Shimmer width={60} height={10} borderRadius={4} style={{ marginBottom: 6 }} />
                <Shimmer width={80} height={14} borderRadius={4} />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.statsContainer}>
            {stats.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.statBox}
                onPress={() => item.screen && navigation.navigate(item.screen)}
                activeOpacity={0.8}
              >
                <View style={[styles.statIconCircle, { backgroundColor: item.color }]}>
                  <item.Icon size={16} color={item.iconColor} />
                </View>
                <Text size={10} color={theme.colors.gray500} align="center" style={{ marginBottom: 2 }} numberOfLines={1} adjustsFontSizeToFit>{item.label}</Text>
                <Text size={12} variant="medium" color={theme.colors.textPrimary} numberOfLines={1} adjustsFontSizeToFit>{item.value}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.jobListSection}>
          <View style={styles.sectionHeader}>
            <Text variant="medium" size={14} color={theme.colors.textPrimary}>
              {t('main.home.nearbyRequests', 'Nearby Job Requests')}
            </Text>
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center' }}
              onPress={() => navigation.navigate('ServiceEngineerJobs')}
            >
              <Text size={12} color={theme.colors.gray500}>{t('common.viewAll', 'View All')}</Text>
              <ChevronArrowIcon size={11} color={theme.colors.gray500} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={{ gap: 12, marginTop: 8 }}>
              {[1, 2, 3].map((item) => (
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
          ) : normalizedJobs.length === 0 ? (
            <View style={[styles.jobCard, { padding: 24, alignItems: 'center', justifyContent: 'center' }]}>
              <EmptyState
                icon={<BagtimerIcon size={40} color={theme.colors.gray300} />}
                title={t('main.home.noNearbyRequests', 'No Nearby Job Requests')}
                subtitle={t('main.home.noNearbyRequestsDesc', 'Active requests will appear here when farmers request service.')}
                containerStyle={{ padding: 0, flex: 0 }}
                isFullScreen={false}
              />
            </View>
          ) : (
            normalizedJobs.slice(0, 3).map((job: any, index: number) => (
              <TouchableOpacity
                key={`${job.id}-${index}`}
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
                {job.type ? (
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
                ) : null}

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
                        <Text style={[styles.tractorText, { flexShrink: 1 }]} numberOfLines={1}>{job.tractor}</Text>
                      </View>
                      {job.distance ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                          <DistanceArrowIcon size={14} color={theme.colors.gray500} style={{ marginRight: 4 }} />
                          <Text style={[styles.distanceText, { flexShrink: 1 }]} numberOfLines={1}>{job.distance}</Text>
                        </View>
                      ) : null}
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
            ))
          )}
        </View>

        {isBannersLoading ? (
          <View style={[styles.bannerCarouselContainer, { marginTop: 16 }]}>
            <View style={[styles.bottomBannerContainer, { width: SCREEN_WIDTH - 32, height: (SCREEN_WIDTH - 32) / 2.25, backgroundColor: theme.colors.gray100, overflow: 'hidden' }]}>
              <Shimmer width={SCREEN_WIDTH - 32} height={(SCREEN_WIDTH - 32) / 2.25} borderRadius={16} />
            </View>
          </View>
        ) : bottomBannersData.length > 0 ? (
          <View style={[styles.bannerCarouselContainer, { marginTop: 16 }]}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleBottomScroll}
              scrollEventThrottle={16}
              style={[styles.bannerScrollView, { width: SCREEN_WIDTH }]}
            >
              {bottomBannersData.map((banner: any, index: number) => {
                const bannerWidth = SCREEN_WIDTH - 32;
                const bannerHeight = bannerWidth / 2.25;
                return (
                  <View key={banner.id || index} style={{ width: SCREEN_WIDTH, alignItems: 'center' }}>
                    <BannerImageItem
                      banner={banner}
                      bannerWidth={bannerWidth}
                      bannerHeight={bannerHeight}
                      cardStyle={styles.bottomBannerContainer}
                      imageStyle={styles.bannerImage}
                      ctaOverlayStyle={styles.ctaButtonOverlay}
                      ctaTextStyle={styles.ctaButtonText}
                      onPress={() => handleBannerNavigation(banner.ctaLinkUrl, navigation)}
                    />
                  </View>
                );
              })}
            </ScrollView>

            {/* Carousel Pagination Dots */}
            {bottomBannersData.length > 1 && (
              <View style={styles.carouselDotsRow}>
                {bottomBannersData.map((_: any, index: number) => (
                  <View
                    key={index}
                    style={[
                      styles.carouselDot,
                      activeBottomBanner === index && styles.carouselActiveDot,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        ) : null}

        {/* Recent Activity Card is now absolute positioned outside the ScrollView */}

        {/* How It Works Section */}
        <HowItWorksSection />

        {/* How TractorWalla Works? Card */}
        <View style={styles.howItWorksCardSection}>
          <View style={styles.howItWorksCard}>
            <Text variant="semiBold" size={16} color={theme.colors.textPrimary} style={styles.howItWorksCardTitle}>
              {t('main.home.howTractorWallaWorks', 'How TractorWalla Works?')}
            </Text>

            <View style={styles.workflowStep}>
              <View style={styles.numberCircle}>
                <Text size={11} variant="bold" color={theme.colors.white}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="bold" size={13} color={theme.colors.textPrimary}>
                  {t('main.home.seStep1Title', 'Receive Service Requests')}
                </Text>
                <Text size={11} color={theme.colors.gray500} style={{ marginTop: 2 }}>
                  {t('main.home.seStep1Desc', 'Get instant notifications for nearby tractor repair and maintenance jobs.')}
                </Text>
              </View>
            </View>

            <View style={styles.workflowStep}>
              <View style={styles.numberCircle}>
                <Text size={11} variant="bold" color={theme.colors.white}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="bold" size={13} color={theme.colors.textPrimary}>
                  {t('main.home.seStep2Title', 'Inspect & Repair')}
                </Text>
                <Text size={11} color={theme.colors.gray500} style={{ marginTop: 2 }}>
                  {t('main.home.seStep2Desc', 'Visit the site, diagnose the tractor issues, and fix them professionally.')}
                </Text>
              </View>
            </View>

            <View style={styles.workflowStep}>
              <View style={styles.numberCircle}>
                <Text size={11} variant="bold" color={theme.colors.white}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="bold" size={13} color={theme.colors.textPrimary}>
                  {t('main.home.seStep3Title', 'Complete & Earn')}
                </Text>
                <Text size={11} color={theme.colors.gray500} style={{ marginTop: 2 }}>
                  {t('main.home.seStep3Desc', 'Get paid instantly upon successful completion of the service job.')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Brands we work with Section */}
        <View style={styles.brandsSection}>
          <Text variant="semiBold" size={16} color={theme.colors.textPrimary} style={styles.brandsTitle}>
            {t('main.home.brandsWeWorkWith', 'Brands we work with')}
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.brandsScrollContent}
          >
            {brands.map((brand: any, idx: number) => {
              return (
                <View key={idx} style={styles.brandContainer}>
                  <View style={styles.brandLogoBox}>
                    {brand.logoUrl ? (
                      <Image
                        source={{ uri: getAbsoluteUrl(brand.logoUrl) }}
                        style={{ width: 36, height: 36 }}
                        resizeMode="contain"
                      />
                    ) : (
                      <Image
                        source={ImageFalbackImage}
                        style={{ width: 36, height: 36 }}
                        resizeMode="contain"
                      />
                    )}
                  </View>
                  <Text size={11} variant="medium" color={theme.colors.textPrimary} style={{ marginTop: 6 }} numberOfLines={1}>
                    {brand.name}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </ScrollView>

      {activeBooking && (
        <TouchableOpacity
          style={styles.recentActivityCard}
          onPress={() => {
            if (isOffline) {
              Alert.alert(
                t('common.offline', 'Offline'),
                t('common.offlineMessage', 'Please check your internet connection to view details.')
              );
              return;
            }
            const bId = activeBooking.id || activeBooking._id;
            const isReached = activeBooking.status === 'reached_verified' || activeBooking.trackingPhase === 'reached' || activeBooking.status === 'reached' || activeBooking.reachedAt;
            const vBrandId = activeBooking.vehicleBrandId || activeBooking.brandId;
            const vModelId = activeBooking.vehicleModelId || activeBooking.brandModelId;

            if (activeBookingPartsAdded || activeBooking.status === 'parts_added') {
              navigation.navigate('JobCompletion', { bookingId: bId, vehicleBrandId: vBrandId, vehicleModelId: vModelId });
            } else if (isReached) {
              navigation.navigate('PartsRequirement', { bookingId: bId, vehicleBrandId: vBrandId, vehicleModelId: vModelId });
            } else {
              navigation.navigate('JobTracking', { bookingId: bId, vehicleBrandId: vBrandId, vehicleModelId: vModelId });
            }
          }}
          activeOpacity={0.9}
        >
          <View style={styles.activityBadge}>
            <Text size={12} color={theme.colors.black} variant="bold">
              {activeBooking.earningsText || (activeBooking.earnings ? `₹${activeBooking.earnings}` : '') || (activeBooking.price ? `₹${activeBooking.price}` : '') || (activeBooking.pricing?.grandTotal ? `₹${activeBooking.pricing.grandTotal}` : '')}
            </Text>
          </View>
          <View style={styles.activityInfo}>
            {activeBooking.customer?.profilePhotoUrl || activeBooking.customerProfilePhoto ? (
              <Image source={{ uri: getAbsoluteUrl(activeBooking.customer?.profilePhotoUrl || activeBooking.customerProfilePhoto) }} style={{ width: 44, height: 44, borderRadius: 22 }} />
            ) : (
              <Image source={DummyUserImage} style={{ width: 44, height: 44, borderRadius: 22 }} />
            )}
            <View>
              <Text variant="semiBold" size={14} color={theme.colors.textPrimary}>
                {activeBooking.customerName || activeBooking.customer?.name || ''}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                <BagtimerIcon size={12} color={theme.colors.gray500} />
                <Text size={11} color={theme.colors.gray500} style={{ marginLeft: 4 }}>
                  {activeBooking.serviceTitle || activeBooking.service?.title || activeBooking.categoryName || activeBooking.type || activeBooking.serviceType || ''}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.arrowCircle}>
            <NextIcon size={16} color={theme.colors.white} />
          </View>
        </TouchableOpacity>
      )}
    </ScreenWrapper>
  )
}

export default ServiceEngineerHome;