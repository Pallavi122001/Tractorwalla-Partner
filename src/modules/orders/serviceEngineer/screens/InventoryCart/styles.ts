import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    listContent: {
      padding: 16,
      paddingBottom: 40,
    },
    sectionTitle: {
      marginBottom: 16,
      color: theme.colors.textPrimary,
    },
    cardMargin: {
      marginBottom: 16,
    },
    footerContent: {
      marginTop: 8,
    },
    addMoreBtn: {
      alignItems: 'center',
      paddingVertical: 5,
      borderWidth: 1,
      borderColor: theme.colors.AzureBlue,
      borderStyle: 'dashed',
      borderRadius: 12,
      marginBottom: 20,
      backgroundColor: 'rgba(33, 150, 243, 0.05)',
    },
    confirmBtn: {
      marginTop: 20,
    },
  });
