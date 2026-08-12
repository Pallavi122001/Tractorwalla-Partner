import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: theme.colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContainer: {
      backgroundColor: theme.colors.white,
      width: '100%',
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
    },
    modalClose: {
      position: 'absolute',
      right: 16,
      top: 16,
    },
    modalIconContainer: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: theme.colors.gray50,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: theme.fontfamily.poppinsBold,
      color: theme.colors.textPrimary,
      marginBottom: 8,
    },
    modalMessage: {
      fontSize: 13,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
      textAlign: 'center',
      marginBottom: 24,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12,
      width: '100%',
    },
    modalButton: {
      flex: 1,
      height: 44,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
  });
