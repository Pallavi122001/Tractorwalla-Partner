import React from 'react';
import { ScrollView, Image, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  Loader,
} from '@components';
import { createStyles } from './styles';
import { StarIcon, ClockIcon, CloseIcon, LightingIcon } from '@assets/icons';
import { useEngineerProfileRatings } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { DummyUserImage } from '@assets/images';

const RatingReviewsScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  // Fetch direct backend ratings data
  const { data: ratingsData, isLoading, refetch, isRefetching } = useEngineerProfileRatings();
  const ratings = ratingsData?.ratings;
  const overview = ratingsData?.overview;

  if (isLoading) {
    return (
      <ScreenWrapper>
        <View style={styles.container}>
          <SecondaryHeader
            title={t('main.profile.ratings.header')}
            onBack={() => navigation.goBack()}
          />
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Loader visible={true} inline={true} color={theme.colors.DeepGreen} />
          </View>
        </View>
      </ScreenWrapper>
    );
  }

  const getAvatarSource = () => {
    const photoUrl = overview?.profilePhotoUrl || overview?.profileImageUrl;
    if (photoUrl) {
      return { uri: getAbsoluteUrl(photoUrl) };
    }
    return DummyUserImage;
  };

  const distribution = ratings?.distribution || { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  const totalReviews = ratings?.totalReviews || 0;

  const ratingDistribution = [
    { label: '5', count: distribution['5'] || 0, percentage: totalReviews > 0 ? ((distribution['5'] || 0) / totalReviews) * 100 : 0 },
    { label: '4', count: distribution['4'] || 0, percentage: totalReviews > 0 ? ((distribution['4'] || 0) / totalReviews) * 100 : 0 },
    { label: '3', count: distribution['3'] || 0, percentage: totalReviews > 0 ? ((distribution['3'] || 0) / totalReviews) * 100 : 0 },
    { label: '2', count: distribution['2'] || 0, percentage: totalReviews > 0 ? ((distribution['2'] || 0) / totalReviews) * 100 : 0 },
    { label: '1', count: distribution['1'] || 0, percentage: totalReviews > 0 ? ((distribution['1'] || 0) / totalReviews) * 100 : 0 },
  ];

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <SecondaryHeader
          title={t('main.profile.ratings.header')}
          onBack={() => navigation.goBack()}
        />

        <ScrollView
          contentContainerStyle={styles.innerContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={[theme.colors.DeepGreen]}
              tintColor={theme.colors.DeepGreen}
            />
          }
        >
          {/* User Profile Card */}
          <View style={styles.userCard}>
            <View style={styles.userHeader}>
              <Image
                source={getAvatarSource()}
                style={styles.avatar}
              />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{overview?.name || ''}</Text>
                <Text style={styles.userRole}>{overview?.designation || ''}</Text>
                <Text style={styles.userExp}>{overview?.experienceLabel || ''}</Text>
              </View>
              {overview?.isVerified && (
                <View style={styles.verifiedBadge}>
                  <StarIcon size={10} color={theme.colors.white} />
                  <Text style={styles.verifiedText}>{t('main.profile.ratings.verified')}</Text>
                </View>
              )}
            </View>
            <View style={styles.divider} />
            <Text style={styles.userStats}>
              {overview?.location ? `${overview.location} | ` : ''}
              <Text style={styles.statHighlight}>
                {t('main.profile.ratings.jobsCompleted', { count: ratings?.totalJobsCompleted ?? 0 })}
              </Text>
            </Text>
          </View>

          {/* Ratings Overview Card */}
          <View style={styles.ratingCard}>
            {ratings?.isTopRated && (
              <View style={styles.ratingHeader}>
                <View style={styles.topRatedBadge}>
                  <StarIcon size={10} color={theme.colors.amber} />
                  <Text style={styles.topRatedText}>{t('main.profile.ratings.topRated')}</Text>
                </View>
              </View>
            )}

            <View style={styles.ratingOverview}>
              <View style={styles.largeRatingContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.largeRating}>{(ratings?.averageRating ?? 0).toFixed(1)}</Text>
                  <StarIcon size={24} color={theme.colors.amber} />
                </View>
                <Text style={styles.ratingSubtext}>{t('main.profile.ratings.basedOnReviews', { count: totalReviews })}</Text>
              </View>

              <View style={styles.barsContainer}>
                {ratingDistribution.map((item) => (
                  <View key={item.label} style={styles.barRow}>
                    <Text style={styles.barLabel}>{item.label} <StarIcon size={10} color={theme.colors.amber} /></Text>
                    <View style={styles.barBackground}>
                      <View style={[styles.barFill, { width: `${item.percentage}%` }]} />
                    </View>
                    <Text style={styles.barCount}>{item.count}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* How Ratings Work Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoTitleContainer}>
              <View style={styles.accentLine} />
              <Text style={styles.infoTitle}>{t('main.profile.ratings.howItWorks')}</Text>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIconContainer}>
                <ClockIcon size={18} color={theme.colors.gray600} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('main.profile.ratings.completeJobs')}</Text>
                <Text style={styles.infoDesc}>{t('main.profile.ratings.completeJobsDesc')}</Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIconContainer}>
                <StarIcon size={18} color={theme.colors.amber} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('main.profile.ratings.highQuality')}</Text>
                <Text style={styles.infoDesc}>{t('main.profile.ratings.highQualityDesc')}</Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIconContainer}>
                <CloseIcon size={18} color={theme.colors.primaryRed} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('main.profile.ratings.avoidCancellations')}</Text>
                <Text style={styles.infoDesc}>{t('main.profile.ratings.avoidCancellationsDesc')}</Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIconContainer}>
                <LightingIcon size={18} color={theme.colors.amber} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{t('main.profile.ratings.respondQuickly')}</Text>
                <Text style={styles.infoDesc}>{t('main.profile.ratings.respondQuicklyDesc')}</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

export default RatingReviewsScreen;
