import { ScrollView, Image, ImageBackground, TextInput, useWindowDimensions, Alert, RefreshControl, ActivityIndicator, Linking } from 'react-native'
import React, { useState, useEffect, useMemo } from 'react'
import {
  View,
  TouchableOpacity,
  Text,
  ScreenWrapper,
  EmptyState,
  Shimmer,
  HowItWorksSection,
} from '@components';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  BellIcon,
  LangauageIcon,
  LocationIcon,
  RupeeIcon,
  CartIcon,
  DistanceArrowIcon,
  ChevronArrowIcon,
  NextIcon,
  BagtimerIcon,
} from '@assets/icons';
import { ImageFalbackImage, DummyUserImage } from '@assets/images';
import { useAuthStore } from '@store/useAuthStore';
import { useNetworkStore } from '@store/useNetworkStore';

import { createStyles } from './styles';
import { useCatalogBrands, useSupplierPartBookings, useSupplierActiveBooking, useSupplierDashboardSummary, useSupplierTodayPartsOrders, useSupplierHomeAdvertisements, useUnreadNotificationCount } from '@hooks';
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

const SupplierHome = () => {

  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const isOffline = useNetworkStore((state) => state.isOffline);
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const { data: homeAdsResponse, isLoading: isLoadingHomeAds, isPending: isPendingHomeAds, isFetching: isFetchingHomeAds, refetch: refetchHomeAds } = useSupplierHomeAdvertisements();
  const isBannersLoading = isLoadingHomeAds || isPendingHomeAds || (!homeAdsResponse && isFetchingHomeAds);

  const { data: activeBookingData, refetch: refetchActiveBooking } = useSupplierActiveBooking();
  const activeBooking = !isOffline ? activeBookingData?.requests?.[0] : null;


  const { data: dashboardSummaryData, refetch: refetchSummary, isLoading: isLoadingSummary } = useSupplierDashboardSummary();
  const summary = dashboardSummaryData?.summary || dashboardSummaryData?.result || dashboardSummaryData;

  const { data: todayOrdersData } = useSupplierTodayPartsOrders(1);
  const todayOrdersResponse = todayOrdersData?.pages?.[0];

  const todayOrdersCount = summary?.totalOrdersToday || summary?.todayTotalOrders || summary?.todayOrders || summary?.todayCompletedJobs || todayOrdersResponse?.totalOrdersToday || 0;
  const totalEarningsToday = summary?.totalEarningsToday || summary?.todayEarnings || 0;
  const formattedEarnings = Number(totalEarningsToday).toLocaleString('en-IN');


  const [activeBanner, setActiveBanner] = useState(0);
  const [activeBottomBanner, setActiveBottomBanner] = useState(0);

  const { data: brandsData } = useCatalogBrands();
  const brands = brandsData?.brands || [];

  const { data: bookingsResponse, isLoading, refetch } = useSupplierPartBookings();
  const [refreshing, setRefreshing] = useState(false);

  const bookings = bookingsResponse?.requests || [];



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

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      refetch();
      refetchActiveBooking();
      refetchSummary();
      refetchHomeAds();
    });
    return unsubscribe;
  }, [navigation, refetch, refetchActiveBooking, refetchSummary, refetchHomeAds]);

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

  const { data: unreadCount = 0 } = useUnreadNotificationCount();

  const stats = [
    { label: t('main.home.ordersToday', "Orders Today"), value: `${todayOrdersCount} Orders`, Icon: CartIcon, color: theme.colors.AzureBlue, iconColor: theme.colors.white, screen: 'SupplierTodayOrders' },
    { label: t('main.home.earningsToday', "Earnings Today"), value: `₹ ${formattedEarnings}`, Icon: RupeeIcon, color: theme.colors.greenSuccess, iconColor: theme.colors.white, screen: 'SupplierTodayEarnings' },
  ];

  return (
    <ScreenWrapper
      withBottomInset={false}
      statusBarColor={theme.colors.DeepGreen}
      barStyle="light-content"
    >
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <Text variant="semiBold" size={20} color={theme.colors.white} numberOfLines={1} style={{ flex: 1, marginRight: 8 }}>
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



        {/* <View style={styles.searchBarContainer}>
          <SearchIcon size={16} color={theme.colors.gray500} style={styles.searchIcon} />
          <TextInput
            placeholder={t('Search parts, orders, or mechanics')}
            placeholderTextColor={theme.colors.gray500}
            style={styles.searchInput}
          />
        </View> */}
      </View>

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
          {t('main.home.yourPerformanceToday', 'Your Performance Today')}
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
              {t('main.home.incomingRequests', 'Incoming Requests')}
            </Text>
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center' }}
              onPress={() => navigation.navigate('SupplierJobs')}
            >
              <Text size={12} color={theme.colors.gray500}>{t('common.viewAll', 'View All')}</Text>
              <ChevronArrowIcon size={11} color={theme.colors.gray500} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={{ padding: 16, gap: 12 }}>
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
          ) : bookings.length === 0 ? (
            <View style={[styles.jobCard, { padding: 24, alignItems: 'center', justifyContent: 'center' }]}>
              <EmptyState
                icon={<BagtimerIcon size={40} color={theme.colors.gray300} />}
                title={t('main.home.noIncomingRequests', 'No Incoming Requests')}
                subtitle={t('main.home.noIncomingRequestsDesc', 'Active booking requests will appear here.')}
                containerStyle={{ padding: 0, flex: 0 }}
                isFullScreen={false}
              />
            </View>
          ) : (
            bookings.slice(0, 3).map((request) => {
              const reqId = request.requestId || '';
              const rawDisplayId = request.partBookingReference || (reqId ? `ID: ${reqId.substring(Math.max(0, reqId.length - 6)).toUpperCase()}` : 'N/A');
              const displayId = rawDisplayId.length > 12 ? rawDisplayId.substring(0, 5) + '...' + rawDisplayId.substring(rawDisplayId.length - 4) : rawDisplayId;
              const name = request.customerName || request.serviceEngineer?.name || '';
              const address = request.serviceLocationSummary || '';
              const distance = (request.distanceKm !== undefined && request.distanceKm !== null) ? `${request.distanceKm} Km Away` : '';
              const tractorModel = request.vehicleName || '';
              const value = `₹${request.subtotal !== undefined && request.subtotal !== null ? request.subtotal : (request.totalAmount || 0)}`;

              return (
                <TouchableOpacity
                  key={reqId}
                  style={styles.jobCard}
                  onPress={() => {
                    if (isOffline) {
                      Alert.alert(
                        t('common.offline', 'Offline'),
                        t('common.offlineMessage', 'Please check your internet connection to view details.')
                      );
                      return;
                    }
                    if (request.status === 'accepted') {
                      navigation.navigate('SupplierOrderTracking', { orderId: reqId });
                    } else {
                      navigation.navigate('SupplierOrderDetails', { partId: reqId });
                    }
                  }}
                >
                  <View style={styles.jobMainInfo}>
                    {request.customerProfilePhotoUrl || request.serviceEngineer?.profilePhotoUrl ? (
                      <Image source={{ uri: getAbsoluteUrl(request.customerProfilePhotoUrl || request.serviceEngineer?.profilePhotoUrl) }} style={styles.customerAvatar} />
                    ) : (
                      <Image source={DummyUserImage} style={styles.customerAvatar} />
                    )}
                    <View style={styles.customerDetails}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={{ flexShrink: 1, marginRight: 8 }} numberOfLines={1}>{name}</Text>
                        <Text size={10} color={theme.colors.gray400} style={{ flexShrink: 0 }}>{displayId}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <LocationIcon size={12} color={theme.colors.orangeAccent} />
                        <Text size={12} color={theme.colors.gray500} style={{ marginLeft: 4, flexShrink: 1 }} numberOfLines={1}>
                          {address && address.length > 30 ? address.substring(0, 30) + '...' : address}
                        </Text>
                      </View>
                      <View style={[styles.distanceBadge, { flexShrink: 1 }]}>
                        <DistanceArrowIcon size={10} color={theme.colors.gray600} />
                        <Text size={10} color={theme.colors.gray600} style={{ marginLeft: 4, flexShrink: 1 }} numberOfLines={1}>{distance}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.dottedDivider} />

                  <View style={styles.infoRow}>
                    <Text size={12} color={theme.colors.gray500} style={{ flexShrink: 1 }}>{t('main.home.tractorModel', 'Tractor Model')}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                      {request.brandLogoUrl ? (
                        <Image source={{ uri: getAbsoluteUrl(request.brandLogoUrl) }} style={{ width: 16, height: 16, marginRight: 4 }} resizeMode="contain" />
                      ) : null}
                      <Text variant="semiBold" size={12} color={theme.colors.textPrimary} style={{ textAlign: 'right' }} numberOfLines={1}>{tractorModel}</Text>
                    </View>
                  </View>
                  <View style={styles.infoRow}>
                    <Text size={12} color={theme.colors.gray500}>{t('main.home.value', 'Value')}</Text>
                    <Text variant="semiBold" size={16} color={theme.colors.successDeep}>{value}</Text>
                  </View>

                  <View style={[styles.btnReject, { width: '100%', marginTop: 12, borderWidth: 1, borderColor: theme.colors.gray200, backgroundColor: theme.colors.white, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 8 }]}>
                    <Text size={14} variant="medium" color={theme.colors.gray600}>
                      {request.status === 'accepted' ? t('orderFlow.trackOrder', 'Track Order') : t('common.viewDetails', 'View Details')}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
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
                  {t('main.home.supplierStep1Title', 'Receive Parts Orders')}
                </Text>
                <Text size={11} color={theme.colors.gray500} style={{ marginTop: 2 }}>
                  {t('main.home.supplierStep1Desc', 'Farmers and mechanics order parts directly from your inventory.')}
                </Text>
              </View>
            </View>

            <View style={styles.workflowStep}>
              <View style={styles.numberCircle}>
                <Text size={11} variant="bold" color={theme.colors.white}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="bold" size={13} color={theme.colors.textPrimary}>
                  {t('main.home.supplierStep2Title', 'Prepare & Dispatch')}
                </Text>
                <Text size={11} color={theme.colors.gray500} style={{ marginTop: 2 }}>
                  {t('main.home.supplierStep2Desc', 'Package the requested parts for delivery or immediate pickup.')}
                </Text>
              </View>
            </View>

            <View style={styles.workflowStep}>
              <View style={styles.numberCircle}>
                <Text size={11} variant="bold" color={theme.colors.white}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="bold" size={13} color={theme.colors.textPrimary}>
                  {t('main.home.supplierStep3Title', 'Grow Your Business')}
                </Text>
                <Text size={11} color={theme.colors.gray500} style={{ marginTop: 2 }}>
                  {t('main.home.supplierStep3Desc', 'Earn more by supplying to a larger network of TractorWalla partners.')}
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
            navigation.navigate('SupplierOrderTracking', {
              orderId: activeBooking.requestId,
            });
          }}
        ><View style={styles.activityBadge}>
            <Text size={12} color={theme.colors.black} variant="bold">
              ₹{activeBooking.subtotal !== undefined && activeBooking.subtotal !== null ? activeBooking.subtotal : activeBooking.totalAmount}
            </Text>
          </View>

          <View style={styles.activityInfo}>
            {activeBooking.customerProfilePhotoUrl || activeBooking.serviceEngineer?.profilePhotoUrl || activeBooking.customer?.profilePhotoUrl ? (
              <Image
                source={{ uri: getAbsoluteUrl(activeBooking.customerProfilePhotoUrl || activeBooking.serviceEngineer?.profilePhotoUrl || activeBooking.customer?.profilePhotoUrl) }}
                style={{ width: 44, height: 44, borderRadius: 22 }}
              />
            ) : (
              <Image
                source={DummyUserImage}
                style={{ width: 44, height: 44, borderRadius: 22 }}
              />
            )}

            <View>
              <Text
                variant="semiBold"
                size={14}
                color={theme.colors.textPrimary}
              >
                {activeBooking.customerName}
              </Text>

              <Text
                size={11}
                color={theme.colors.gray500}
              >
                {activeBooking.serviceTitle}
              </Text>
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

export default SupplierHome;
