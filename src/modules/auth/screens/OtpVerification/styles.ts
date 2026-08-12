import { StyleSheet, Dimensions } from 'react-native';
import { AppTheme } from '@theme';

const { width } = Dimensions.get('window');

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.white,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingBottom: 20,
    },
    sliderSection: {
      height: 250,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 25,
      marginBottom: 10,
    },
    slide: {
      width: width - 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    serviceText: {
      marginTop: 10,
      color: theme.colors.textPrimary,
      textAlign: 'center',
      fontFamily: theme.fontfamily.poppinsRegular,
    },
    paginationDots: {
      flexDirection: 'row',
      marginTop: 5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginHorizontal: 3,
    },
    inputCard: {
      padding: 20,
      backgroundColor: theme.colors.white,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 24,
      marginHorizontal: 0,
      marginTop: 15,
      marginBottom: 20,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 2,
    },
    subText: {
      marginTop: 8,
      lineHeight: 18,
      fontFamily: theme.fontfamily.poppinsRegular,
    },
    otpWrapper: {
      width: '100%',
      alignSelf: 'center',
      // height: 70,
      justifyContent: 'center',
      alignItems: 'center',
      marginVertical: 5,
    },
    timerSection: {
      alignItems: 'center',
      marginBottom: 10,
    },
    timerRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    resendBtn: {
      marginTop: 5,
    },
    button: {
      width: '100%',
    },
  });
