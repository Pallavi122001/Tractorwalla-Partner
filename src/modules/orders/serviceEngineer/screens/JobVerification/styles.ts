import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: 100,
    },
    section: {
      padding: 16,
      backgroundColor: theme.colors.white,
      marginBottom: 12,
    },
    subtitle: {
      marginTop: 4,
      marginBottom: 16,
    },
    photoGrid: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
      paddingTop: 8,
      paddingRight: 8,
    },
    photoWrapper: {
      position: 'relative',
    },
    photo: {
      width: 80,
      height: 80,
      borderRadius: 12,
    },
    removeBtn: {
      position: 'absolute',
      top: -8,
      right: -8,
      backgroundColor: '#E53935', // Red color for remove
      borderRadius: 12,
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.colors.white,
      zIndex: 10,
    },
    uploadRow: {
      flexDirection: 'row',
      gap: 12,
    },
    uploadBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.AzureBlue,
      borderStyle: 'dashed',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(33, 150, 243, 0.05)',
    },
    rateText: {
      marginBottom: 12,
    },
    starsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 12,
      marginBottom: 16,
    },
    star: {
      fontSize: 32,
    },
    notesContainer: {
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      borderRadius: 12,
      padding: 12,
      minHeight: 100,
    },
    notesLabel: {
      marginBottom: 8,
    },
    notesInput: {
      fontSize: 14,
      color: theme.colors.textPrimary,
      textAlignVertical: 'top',
    },
    footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 16,
      backgroundColor: theme.colors.white,
      borderTopWidth: 1,
      borderTopColor: theme.colors.gray100,
    },
    successContainer: {
      padding: 24,
      alignItems: 'center',
    },
    successTitle: {
      marginBottom: 24,
    },
    successIconWrapper: {
      marginBottom: 24,
    },
    successFooter: {
      marginTop: 32,
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      gap: 16,
    },
    backHomeBtn: {
      flex: 1,
      paddingVertical: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    viewEarningsBtn: {
      flex: 1,
    },
    otpContainer: {
      padding: 24,
      alignItems: 'center',
    },
    otpSubtitle: {
      marginBottom: 24,
    },
    resendText: {
      marginTop: 20,
      marginBottom: 8,
    },
    verifyBtn: {
      marginTop: 32,
      width: '100%',
    },
  });
