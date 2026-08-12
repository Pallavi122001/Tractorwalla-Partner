import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    tabBar: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 8,
    },
    tab: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: theme.colors.brandRedLight,
    },
    activeTab: {
      backgroundColor: theme.colors.errorRed,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    list: {
      paddingHorizontal: 16,
    },
    payoutCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.white,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
      marginBottom: 12,
      alignItems: 'center',
    },
    cardLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    iconContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pendingIcon: { backgroundColor: theme.colors.YellowLight },
    approvedIcon: { backgroundColor: theme.colors.blueLight },
    creditIcon: { backgroundColor: theme.colors.lightGreenSuccess },
    creditedIcon: { backgroundColor: theme.colors.lightGreenSuccess },
    rejectedIcon: { backgroundColor: theme.colors.brandRedLight },
    payoutInfo: {
      gap: 2,
    },
    cardRight: {
      alignItems: 'flex-end',
      gap: 4,
    },
  });
