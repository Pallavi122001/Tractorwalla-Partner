import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: '#f8f8f8',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      marginBottom: 12,
    },
    leftContent: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 12,
    },
    iconContainer: {
      width: 32,
      height: 32,
      borderRadius: 6,
      backgroundColor: theme.colors.white,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
    },
    textSection: {
      flex: 1,
      flexShrink: 1,
      justifyContent: 'center',
    },
    uploadButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#ebebeb',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      width: 100,
      flexShrink: 0,
    },
    uploadedButton: {
      backgroundColor: theme.colors.brandGreen,
    },
    uploadIcon: {
      marginRight: 6,
    },
    rightActions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    clearButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: (theme.colors.brandRed || '#dc3545') + '15',
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 8,
    },
  });
