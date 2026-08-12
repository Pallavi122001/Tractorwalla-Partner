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
    },
    filterRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    filterButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.white,
      borderWidth: 1,
      borderColor: theme.colors.gray300,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
      gap: 4,
    },
    filterText: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    totalDeductionText: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
    },
    totalAmount: {
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.textPrimary,
    },
    penaltyCard: {
      flexDirection: 'row',
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
      alignItems: 'center',
    },
    iconContainer: {
      width: 28,
      height: 28,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 5,
    },
    contentContainer: {
      flex: 1,
    },
    title: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    subtitle: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
      marginTop: 2,
    },
    amountContainer: {
      alignItems: 'flex-end',
    },
    amount: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.primaryRed,
    },
    date: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray400,
      marginTop: 4,
    },
  });
