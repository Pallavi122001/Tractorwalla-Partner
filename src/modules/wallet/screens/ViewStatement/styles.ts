import { StyleSheet, ViewStyle } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: 20,
    },
    sectionHeader: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: theme.colors.backgroundFaint,
    },
    list: {
      paddingHorizontal: 16,
      marginTop: 12,
    },
  });
