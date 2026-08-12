import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    transactionItem: {
      backgroundColor: theme.colors.white,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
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
    statusBadge: {
      backgroundColor: theme.colors.lightGreenSuccess,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
      marginLeft: 8,
    },
    statusText: {
      color: theme.colors.greenSuccess,
      fontSize: 10,
      fontWeight: '600',
    },
    dottedFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 8,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: theme.colors.gray300,
      borderStyle: 'dashed',
    },
  });
