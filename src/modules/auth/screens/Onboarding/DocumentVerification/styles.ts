import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    innerContent: {
      flexGrow: 1,
      padding: 16,
      paddingTop: 10,
    },
    title: {
      marginBottom: 4,
    },
    subtitle: {
      marginBottom: 4,
      fontFamily: theme.fontfamily.poppinsRegular
    },
    formats: {
      marginBottom: 20,
      fontFamily: theme.fontfamily.poppinsRegular
    },
    form: {
      marginBottom: 30,
      paddingVertical: 10,
    },
    button: {
      marginBottom: 10,
    },
    securityRow: {
      flexDirection: 'row',
      justifyContent: 'center',
    },
    bottomSheetContent: {
      paddingBottom: 20,
    },
    optionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      paddingHorizontal: 10,
      gap: 12,
    },
    optionText: {
      fontSize: 16,
      color: theme.colors.gray900,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.gray100,
      marginHorizontal: 10,
    },
  });
