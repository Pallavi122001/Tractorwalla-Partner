import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 24,
      alignItems: 'center',
    },
    iconContainer: {
      marginTop: 40,
      marginBottom: 30,
    },
    successImage: {
      width: 120,
      height: 120,
    },
    title: {
      textAlign: 'center',
      marginBottom: 12,
    },
    description: {
      textAlign: 'center',
      marginBottom: 40,
      lineHeight: 20,
    },
    detailsCard: {
      width: '100%',
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
      padding: 16,
      gap: 16,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    footer: {
      padding: 16,
    },
  });
