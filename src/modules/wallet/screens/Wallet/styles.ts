import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.white,
    },
    headerBackground: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 60,
      backgroundColor: theme.colors.successDeep,
    },
    scrollContent: {
      paddingBottom: 15,
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginHorizontal: 16,
      marginTop: 20,
      gap: 10,
    },
    statBox: {
      flex: 1,
      backgroundColor: theme.colors.backgroundTertiary,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.gray300,
    },
    payoutStatusBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.YellowLight,
      marginHorizontal: 16,
      marginTop: 20,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.GoldenYellow,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginHorizontal: 16,
      marginTop: 24,
      marginBottom: 16,
    },
    transactionList: {
      marginHorizontal: 16,
    },
    transactionItem: {
      backgroundColor: theme.colors.white,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      marginBottom: 12,
    },
    txHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    txDetailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    txFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 8,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: theme.colors.gray100,
    },
    warningCard: {
      backgroundColor: theme.colors.brandRedLight || '#FDF2F2',
      borderWidth: 1,
      borderColor: theme.colors.primaryRed || '#F8B4B4',
      borderRadius: 12,
      padding: 14,
      marginHorizontal: 16,
      marginTop: 20,
    },
  });
