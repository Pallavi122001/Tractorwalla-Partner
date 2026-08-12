import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.white,
      padding: 16,
      marginBottom: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    title: {
      marginLeft: 8,
      color: theme.colors.textPrimary,
      fontFamily: theme.fontfamily.poppinsSemiBold,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.gray100,
      marginBottom: 16,
    },
    dividerDashed: {
      height: 1,
      borderTopWidth: 1,
      borderColor: theme.colors.gray200,
      borderStyle: 'dashed',
      marginVertical: 12,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    label: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray600,
    },
    value: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    taxNote: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 4,
    },
    totalLabel: {
      fontSize: 16,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.textPrimary,
    },
    totalValue: {
      fontSize: 16,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.textPrimary,
    },
  });
