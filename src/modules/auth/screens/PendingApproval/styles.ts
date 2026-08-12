import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.white,
      paddingHorizontal: 20,
      paddingBottom: 24,
    },
    header: {
      height: 56,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      marginTop: 8,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      backgroundColor: theme.colors.gray50,
    },
    logoutText: {
      marginLeft: 6,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingBottom: 40,
    },
    illustrationContainer: {
      marginBottom: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconCircle: {
      width: 130,
      height: 130,
      borderRadius: 65,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: theme.colors.gray900,
      marginBottom: 12,
    },
    description: {
      lineHeight: 20,
      marginBottom: 30,
      paddingHorizontal: 10,
    },
    reasonCard: {
      width: '100%',
      backgroundColor: theme.colors.brandRed + '08',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.brandRed + '30',
      padding: 16,
      marginBottom: 24,
    },
    reasonLabel: {
      letterSpacing: 0.5,
      marginBottom: 6,
    },
    reasonText: {
      lineHeight: 18,
    },
    infoCard: {
      width: '100%',
      backgroundColor: theme.colors.gray50,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      padding: 16,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.gray200,
      marginVertical: 4,
    },
    footer: {
      marginTop: 'auto',
    },
    primaryButton: {
      width: '100%',
    },
  });
