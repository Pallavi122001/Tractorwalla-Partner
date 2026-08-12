import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    innerContent: {
      paddingHorizontal: 20,
      paddingBottom: 40,
    },
    userCard: {
      backgroundColor: theme.colors.iconBgYellow,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 8,
      marginBottom: 20,
    },
    userHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    avatar: {
      width: 60,
      height: 60,
      borderRadius: 30,
      marginRight: 12,
      backgroundColor: theme.colors.white,
    },
    userInfo: {
      flex: 1,
    },
    userName: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    userRole: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray600,
    },
    userExp: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray600,
    },
    verifiedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.greenSuccess,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      gap: 4,
    },
    verifiedText: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.white,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.gray100,
      marginBottom: 10
    },
    userStats: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray600,
    },
    statHighlight: {
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.textPrimary,
    },
    ratingCard: {
      marginBottom: 20,
      borderColor: theme.colors.gray300,
      borderWidth: 1,
      borderRadius: 16,
      paddingHorizontal: 10,
      paddingVertical: 10,
      backgroundColor: theme.colors.white
    },
    ratingHeader: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginBottom: 8,
    },
    topRatedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.backgroundExtraLight,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      gap: 4,
    },
    topRatedText: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.darkOrange,
    },
    ratingOverview: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    largeRatingContainer: {
      alignItems: 'center',
      marginRight: 30,
    },
    largeRating: {
      fontSize: 36,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    ratingSubtext: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
    },
    barsContainer: {
      flex: 1,
    },
    barRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    barLabel: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
      width: 25,
      textAlign: 'right',
      marginRight: 4,
    },
    barBackground: {
      flex: 1,
      height: 2,
      backgroundColor: theme.colors.gray100,
      borderRadius: 3,
      marginHorizontal: 8,
    },
    barFill: {
      height: 2,
      backgroundColor: theme.colors.greenSuccess,
      borderRadius: 3,
    },
    barCount: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
      width: 20,
    },
    infoCard: {
      marginBottom: 30,
      borderColor: theme.colors.gray300,
      borderWidth: 1,
      borderRadius: 16,
      paddingHorizontal: 10,
      paddingVertical: 10,
      backgroundColor: theme.colors.white
    },
    infoTitleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    accentLine: {
      width: 2,
      height: 20,
      backgroundColor: theme.colors.primaryRed,
      borderRadius: 2,
      marginRight: 10,
    },
    infoTitle: {
      fontSize: 16,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    infoItem: {
      flexDirection: 'row',
      marginBottom: 20,
    },
    infoIconContainer: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.gray50,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    infoContent: {
      flex: 1,
    },
    infoLabel: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    infoDesc: {
      fontSize: 9,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
      marginTop: 2,
      lineHeight: 16,
    },
  });
