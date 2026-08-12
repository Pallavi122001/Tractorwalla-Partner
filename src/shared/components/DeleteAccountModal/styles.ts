import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      backgroundColor: theme.colors.white,
      paddingHorizontal: 24,
      paddingVertical: 28,
      borderRadius: 20,
      alignItems: 'center',
      width: '87%',
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 14,
      elevation: 8,
    },
    iconCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: theme.colors.error + '15',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      marginBottom: 8,
      textAlign: 'center',
    },
    description: {
      marginBottom: 24,
      textAlign: 'center',
      lineHeight: 20,
    },
    actions: {
      width: '100%',
      flexDirection: 'column',
      gap: 12,
    },
  });
