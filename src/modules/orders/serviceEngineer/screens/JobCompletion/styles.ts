import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: 50,
    },
    customerCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: theme.colors.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray100,
      marginBottom: 12,
    },
    avatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      marginRight: 12,
    },
    customerInfo: {
      flex: 1,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    customerName: {
      flex: 1,
      marginRight: 8,
    },
    jobId: {
      alignSelf: 'flex-start',
      marginTop: 2,
    },
    section: {
      paddingHorizontal: 16,
      marginBottom: 24,
    },
    sectionTitle: {
      marginBottom: 12,
    },
    partCard: {
      marginBottom: 12,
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
