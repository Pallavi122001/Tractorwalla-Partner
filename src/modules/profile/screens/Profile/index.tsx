import React, { useState, useEffect, useCallback } from 'react'
import { ScrollView, Image, Switch, RefreshControl, Linking } from 'react-native'
import {
  View,
  TouchableOpacity,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  ProfileOptionItem,
  DeleteAccountModal,
} from '@components';
import { useAuthStore } from '@store/useAuthStore';
import { createStyles } from './styles';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { useEngineerProfile, useToggleEngineerOnlineStatus, useSupplierProfile, useToggleSupplierOnlineStatus, useDeleteSupplierAccount, useDeleteEngineerAccount } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import {
  DocumentIcon,
  TimeLineIcon,
  ReportIcon,
  RatingIcon,
  WalletIcon,
  FeedbackIcon,
  AboutinfoIcon,
  LogoutIcon,
  InstagramIcon,
  FacebookIcon,
  YoutubeIcon,
  TwitterIcon,
  ThreadsIcon,
  LocationIcon,
  TractorIcon,
  ChangelanguageIcon,
  AboutIcon,
  FaqIcon,
  DeleteIcon,
} from '@assets/icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList, RootStackParamList } from '@navigation/NavigationTypes';
import { resetToLogin } from '@navigation/NavigationService';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { DummyUserImage } from '@assets/images';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

const ProfileScreen = ({ navigation }: Props) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation();
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const updateUser = useAuthStore(state => state.updateUser);
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  // Determine role
  const isSupplier = user?.role?.toLowerCase() === 'supplier';

  // Fetch profile based on role
  const { data: engineerProfileData, refetch: refetchEngineer, isRefetching: isRefetchingEngineer } = useEngineerProfile(!isSupplier);
  const { data: supplierProfileData, refetch: refetchSupplier, isRefetching: isRefetchingSupplier } = useSupplierProfile(isSupplier);
  const profileData = isSupplier ? supplierProfileData : engineerProfileData;
  const isRefetching = isSupplier ? isRefetchingSupplier : isRefetchingEngineer;

  const handleRefresh = useCallback(() => {
    if (isSupplier) {
      refetchSupplier();
    } else {
      refetchEngineer();
    }
  }, [isSupplier, refetchSupplier, refetchEngineer]);
  const toggleEngineerOnline = useToggleEngineerOnlineStatus();
  const toggleSupplierOnline = useToggleSupplierOnlineStatus();
  const deleteSupplierAccount = useDeleteSupplierAccount();
  const deleteEngineerAccount = useDeleteEngineerAccount();

  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (isSupplier) {
        refetchSupplier();
      } else {
        refetchEngineer();
      }
    }, [isSupplier, refetchSupplier, refetchEngineer])
  );

  // Active Profile object to display on card - use direct profileData, fallback to user when loading/supplier
  const displayProfile = profileData?.profile || profileData?.result || user;

  const displayAvailability = displayProfile?.personalDetails?.availabilityStatus || displayProfile?.overview?.availabilityStatus || displayProfile?.availabilityStatus || (displayProfile?.isOnline ? 'available' : 'not_available');

  const [isOnline, setIsOnline] = useState(displayAvailability === 'available');

  useEffect(() => {
    if (displayAvailability !== undefined) {
      setIsOnline(displayAvailability === 'available');
    }
  }, [displayAvailability]);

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

    if (!isSupplier) {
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
    } else {
      toggleSupplierOnline.mutate({
        isOnline: value,
        availabilityStatus: updatedAvailability,
      }, {
        onSuccess: (data: any) => {
          const profile = data?.profile || data?.result;
          if (profile) {
            updateUser(profile);
          }
        },
        onError: () => {
          setIsOnline(!value);
          if (originalUser) {
            updateUser(originalUser);
          }
        }
      });
    }
  };

  const handleLogout = () => {
    logout();
    showSnackbar({
      type: 'success',
      title: 'Success',
      description: t('main.profile.logoutSuccess') || 'Logged out successfully',
    });
    resetToLogin();
  };
  const handleDeleteAccount = () => {
    setIsDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    const mutation = isSupplier ? deleteSupplierAccount : deleteEngineerAccount;
    mutation.mutate(undefined, {
      onSuccess: () => {
        setIsDeleteModalVisible(false);
        showSnackbar({
          type: 'success',
          title: 'Success',
          description: t('main.profile.deleteSuccess') || 'Account deleted successfully',
        });
        
        // Wait for modal to close before logging out and navigating to avoid freezing
        setTimeout(() => {
          logout();
          resetToLogin();
        }, 300);
      },
      onError: () => {
        setIsDeleteModalVisible(false);
        showSnackbar({
          type: 'error',
          title: 'Error',
          description: t('main.profile.deleteError') || 'Failed to delete account. Please try again.',
        });
      },
    });
  };

  const handleOpenSocialLink = (url: string) => {
    Linking.openURL(url).catch(err => {
      console.log('Failed to open social link:', err);
    });
  };

  const getProfileImageSource = () => {
    const photoUrl = displayProfile?.overview?.profilePhotoUrl || displayProfile?.overview?.profileImageUrl || displayProfile?.profilePhotoUrl || displayProfile?.profileImage || displayProfile?.profilePhoto || displayProfile?.photo;
    if (photoUrl) {
      return { uri: getAbsoluteUrl(photoUrl) };
    }
    return DummyUserImage;
  };

  const displayLocation = () => {
    const loc =
      displayProfile?.personalDetails?.permanentAddress ||
      displayProfile?.permanentAddress ||
      displayProfile?.address ||
      (typeof displayProfile?.location === 'string' ? displayProfile.location : null) ||
      displayProfile?.location?.shopAddress ||
      displayProfile?.location?.currentLocation ||
      (typeof displayProfile?.overview?.location === 'string' ? displayProfile.overview.location : null) ||
      displayProfile?.overview?.location?.shopAddress ||
      displayProfile?.overview?.location?.currentLocation ||
      displayProfile?.overview?.shopLocation ||
      displayProfile?.overview?.shopAddress ||
      displayProfile?.shopLocation?.shopAddress;

    if (typeof loc === 'string' && loc.trim() !== '') {
      return loc;
    }
    return '';
  };

  const renderUserInfo = () => (
    <TouchableOpacity
      style={styles.userInfoCard}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('UpdateProfile')}
    >
      <View style={styles.avatarContainer}>
        <Image
          source={getProfileImageSource()}
          style={styles.avatar}
          resizeMode="cover"
        />
      </View>
      <View style={styles.userDetails}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text style={styles.userName}>{displayProfile?.name || displayProfile?.personalDetails?.name || displayProfile?.overview?.name || ''}</Text>
          <View style={styles.onlineStatus}>
            <Text style={[styles.onlineText, !isOnline && { color: theme.colors.gray500 }]}>
              {isOnline ? t('main.profile.online', 'Online') : t('main.profile.offline', 'Offline')}
            </Text>
            <Switch
              value={isOnline}
              onValueChange={handleToggleOnline}
              trackColor={{ false: theme.colors.gray300, true: theme.colors.greenBtn }}
              thumbColor={theme.colors.white}
              disabled={isSupplier ? toggleSupplierOnline.isPending : toggleEngineerOnline.isPending}
              style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
            />
          </View>
        </View>

        <View style={styles.userMetaRow}>
          <RatingIcon size={12} color={theme.colors.GoldenYellow} />
          <Text variant="bold" size={12}>
            {isSupplier
              ? (displayProfile?.overview?.rating ?? 0).toFixed(1)
              : (displayProfile?.ratings?.averageRating ?? displayProfile?.averageRating ?? displayProfile?.overview?.rating ?? 0).toFixed(1)}
          </Text>
          <Text size={12} color={theme.colors.gray500}>
            {isSupplier
              ? t('main.profile.ordersCompleted', { count: displayProfile?.overview?.totalOrders ?? displayProfile?.totalOrders ?? 0 })
              : t('main.profile.reviews', { count: displayProfile?.ratings?.totalReviews ?? displayProfile?.totalReviews ?? displayProfile?.overview?.reviewCount ?? displayProfile?.reviewCount ?? 0 })}
          </Text>
        </View>

        {displayLocation() ? (
          <View style={styles.locationRow}>
            <LocationIcon size={12} color={theme.colors.GoldenYellow} />
            <Text size={12} color={theme.colors.gray700} numberOfLines={2}>
              {displayLocation()}
            </Text>
          </View>
        ) : null}

        {isSupplier && (displayProfile?.overview?.shopName || displayProfile?.shopName || displayProfile?.personalDetails?.shopName) ? (
          <View style={styles.storeName}>
            <TractorIcon size={12} color={theme.colors.primaryRed} />
            <Text size={12} color={theme.colors.gray700}>
              {displayProfile?.overview?.shopName || displayProfile?.shopName || displayProfile?.personalDetails?.shopName}
            </Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  const renderSectionHeader = (title: string) => (
    <View style={styles.sectionHeader}>
      <View style={styles.accentLine} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  return (
    <ScreenWrapper
      withBottomInset={false}
      style={styles.container}
      statusBarColor={theme.colors.DeepGreen}
      barStyle="light-content"
    >
      <View style={styles.headerBackground} />
      <SecondaryHeader
        title={t('main.profile.title')}
        backgroundColor="transparent"
        titleColor={theme.colors.white}
        backIconColor={theme.colors.white}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            colors={[theme.colors.white]}
            tintColor={theme.colors.white}
          />
        }
      >
        {renderUserInfo()}

        {/* Account & Settings */}
        <View style={styles.sectionCard}>
          {renderSectionHeader(t('main.profile.accountSettings'))}
          <ProfileOptionItem
            title={t('main.profile.documents')}
            icon={<DocumentIcon size={16} color={theme.colors.gray700} />}
            iconBackgroundColor={theme.colors.iconBgYellow}
            onPress={() => navigation.navigate('Documents')}
            showBorder={!isSupplier}
          />
          {!isSupplier && (
            <>
              <ProfileOptionItem
                title={t('main.profile.jobHistoryHeader')}
                icon={<TimeLineIcon size={16} color={theme.colors.gray700} />}
                iconBackgroundColor={theme.colors.iconBgYellow}
                onPress={() => navigation.navigate('JobHistory')}
              />
              <ProfileOptionItem
                title={t('main.profile.penalties.header')}
                icon={<ReportIcon size={16} color={theme.colors.gray700} />}
                iconBackgroundColor={theme.colors.iconBgYellow}
                onPress={() => navigation.navigate('Penalties')}
              />
              <ProfileOptionItem
                title={t('main.profile.faq')}
                icon={<FaqIcon size={16} color={theme.colors.gray700} />}
                iconBackgroundColor={theme.colors.iconBgYellow}
                onPress={() => navigation.navigate('FAQ')}
              />
              <ProfileOptionItem
                title={t('main.profile.ratingReview')}
                icon={<RatingIcon size={16} color={theme.colors.gray700} />}
                iconBackgroundColor={theme.colors.iconBgYellow}
                onPress={() => navigation.navigate('RatingReviews')}
                showBorder={false}
              />
            </>
          )}
        </View>

        {/* Business & Reports (Supplier Only) */}
        {isSupplier && (
          <View style={styles.sectionCard}>
            {renderSectionHeader(t('main.profile.updateProfile.businessReports'))}
            <ProfileOptionItem
              title={t('main.home.wallet')}
              icon={<WalletIcon size={18} color={theme.colors.gray700} />}
              iconBackgroundColor={theme.colors.iconBgYellow}
              onPress={() => navigation.navigate('Wallet')}
            />
            <ProfileOptionItem
              title={t('main.profile.orderHistory')}
              icon={<AboutinfoIcon size={16} color={theme.colors.gray700} />}
              iconBackgroundColor={theme.colors.iconBgYellow}
              onPress={() => navigation.navigate('OrderHistory')}
            />
            <ProfileOptionItem
              title={t('main.profile.penalties.header', 'Penalties')}
              icon={<ReportIcon size={16} color={theme.colors.gray700} />}
              iconBackgroundColor={theme.colors.iconBgYellow}
              onPress={() => navigation.navigate('Penalties')}
            />
            <ProfileOptionItem
              title={t('main.profile.faq')}
              icon={<FaqIcon size={16} color={theme.colors.gray700} />}
              iconBackgroundColor={theme.colors.iconBgYellow}
              onPress={() => navigation.navigate('FAQ')}
            />
            <ProfileOptionItem
              title={t('main.profile.reportsAnalytics')}
              icon={<ReportIcon size={16} color={theme.colors.gray700} />}
              iconBackgroundColor={theme.colors.iconBgYellow}
              onPress={() => navigation.navigate('ReportsAnalytics')}
              showBorder={false}
            />
          </View>
        )}

        {/* Support & More */}
        <View style={styles.sectionCard}>
          {renderSectionHeader(t('main.profile.supportMore'))}
          <ProfileOptionItem
            title={t('main.profile.language')}
            icon={<ChangelanguageIcon size={16} color={theme.colors.gray700} />}
            iconBackgroundColor={theme.colors.iconBgYellow}
            onPress={() => navigation.navigate('ChooseLanguage')}
          />
          <ProfileOptionItem
            title={t('main.profile.sendFeedback')}
            icon={<FeedbackIcon size={16} color={theme.colors.gray700} />}
            iconBackgroundColor={theme.colors.iconBgYellow}
            onPress={() => navigation.navigate('SendFeedback')}
          />
          <ProfileOptionItem
            title={t('main.profile.reportIssue')}
            icon={<ReportIcon size={16} color={theme.colors.gray700} />}
            iconBackgroundColor={theme.colors.iconBgYellow}
            onPress={() => navigation.navigate('ReportIssue')}
          />
          <ProfileOptionItem
            title={t('main.profile.about')}
            icon={<AboutIcon size={16} color={theme.colors.gray700} />}
            iconBackgroundColor={theme.colors.iconBgYellow}
            onPress={() => navigation.navigate('About')}
          />
          <ProfileOptionItem
            title={t('main.profile.logout')}
            icon={<LogoutIcon size={16} color={theme.colors.primaryRed} />}
            iconBackgroundColor={theme.colors.iconBgYellow}
            onPress={handleLogout}
            showBorder={false}
          />
        </View>

        {/* Delete Account */}
        <View style={styles.sectionCard}>
          <ProfileOptionItem
            title={t('main.profile.deleteAccount')}
            icon={<DeleteIcon size={16} color={theme.colors.primaryRed || '#CF2C3E'} />}
            iconBackgroundColor={theme.colors.brandRedLight || '#FFF5F5'}
            titleColor={theme.colors.primaryRed || '#CF2C3E'}
            onPress={handleDeleteAccount}
            showBorder={false}
          />
        </View>

        {/* Connect With Us */}
        <View style={styles.socialCard}>
          {renderSectionHeader(t('main.profile.connectWithUs'))}
          <View style={styles.socialGrid}>
            <TouchableOpacity style={styles.socialItem} onPress={() => handleOpenSocialLink('https://www.instagram.com/tractorwallatw')}>
              <View style={styles.socialIconWrapper}>
                <InstagramIcon size={24} />
              </View>
              <Text style={styles.socialLabel}>{t('main.profile.instagram')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialItem} onPress={() => handleOpenSocialLink('https://www.facebook.com/share/19BiCmT2he/?mibextid=wwXIfr')}>
              <View style={styles.socialIconWrapper}>
                <FacebookIcon size={24} />
              </View>
              <Text style={styles.socialLabel}>{t('main.profile.facebook')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialItem} onPress={() => handleOpenSocialLink('https://www.youtube.com/@TractorWallatw')}>
              <View style={styles.socialIconWrapper}>
                <YoutubeIcon size={24} />
              </View>
              <Text style={styles.socialLabel}>{t('main.profile.youtube')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialItem} onPress={() => handleOpenSocialLink('https://x.com/ttdlofficial')}>
              <View style={styles.socialIconWrapper}>
                <TwitterIcon size={24} color="#000000" />
              </View>
              <Text style={styles.socialLabel}>{t('main.profile.twitter', 'X-Twitter')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <DeleteAccountModal
        visible={isDeleteModalVisible}
        onClose={() => setIsDeleteModalVisible(false)}
        onConfirm={handleConfirmDelete}
        isLoading={isSupplier ? deleteSupplierAccount.isPending : deleteEngineerAccount.isPending}
        description={
          isSupplier
            ? (t('main.profile.deleteAccountConfirmMessageSupplier') || 'All your data, orders, and inventory information will be permanently removed.')
            : (t('main.profile.deleteAccountConfirmMessageEngineer') || 'All your data, bookings, and vehicle information will be permanently removed.')
        }
      />
    </ScreenWrapper>
  );
};

export default ProfileScreen;
