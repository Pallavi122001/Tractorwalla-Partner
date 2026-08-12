import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    content: {
      flex: 1,
      padding: 20,
      backgroundColor: theme.colors.background,
    },
    headerTextRow: {
      marginBottom: 30,
    },
    illustrationBox: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    illustration: {
      width: '80%',
      height: 250,
    },
    addBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: theme.colors.successBorder,
      borderStyle: 'dashed',
      borderRadius: 12,
      width: '100%',
      justifyContent: 'center',
      marginBottom: 60,
      backgroundColor: theme.colors.successFaint,
    },
    footer: {
      width: '100%',
      paddingBottom: 20,
    },
    skipBtn: {
      width: '100%',
      borderColor: theme.colors.darkGray,
    },
  });
