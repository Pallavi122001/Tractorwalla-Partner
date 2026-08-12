import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    listContent: {
      padding: 16,
    },
    summaryBanner: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.colors.brandGreenFaint || 'rgba(30, 99, 63, 0.08)',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.successBorder || 'rgba(0, 133, 63, 0.1)',
      marginHorizontal: 16,
      marginTop: 16,
    },
    summaryLabel: {
      fontSize: 13,
      fontFamily: theme.fontfamily?.poppinsMedium || 'System',
      color: theme.colors.successDeep || '#1E633F',
    },
    summaryValue: {
      fontSize: 16,
      fontFamily: theme.fontfamily?.poppinsBold || 'System',
      color: theme.colors.successDeep || '#1E633F',
    },
    card: {
      backgroundColor: theme.colors.cardBackground,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      marginRight: 12,
    },
    userMeta: {
      justifyContent: 'center',
    },
    userName: {
      fontSize: 15,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      marginBottom: 2,
      color: theme.colors.textPrimary,
    },
    distanceBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.gray100,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      gap: 4,
    },
    distanceText: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.gray600,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      backgroundColor: theme.colors.lightgreen,
    },
    statusText: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.brandGreen,
    },
    tractorLabel: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      marginBottom: 12,
      color: theme.colors.gray700,
    },
    partsContainer: {
      backgroundColor: theme.colors.cardBackground,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
    },
    partsTitle: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.AzureBlue,
      marginBottom: 8,
    },
    partRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    partName: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray700,
    },
    partPrice: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.gray700,
    },
    partsDivider: {
      height: 1,
      backgroundColor: theme.colors.gray100,
      borderStyle: 'dashed',
      marginVertical: 8,
      borderRadius: 1,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    totalLabel: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.gray500,
    },
    totalValue: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.greenSuccess,
    },
    timestamp: {
      fontSize: 11,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
    },
  });
