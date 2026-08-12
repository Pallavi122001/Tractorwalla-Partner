// styles.ts
import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background
    },
    headerRight: {
      backgroundColor: theme.colors.white,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
    },
    headerRightText: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.gray700,
    },
    card: {
      backgroundColor: theme.colors.white,
      padding: 16,
      borderRadius: 12,
      marginBottom: 16,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    title: {
      fontSize: 13,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.black,
      flex: 1,
    },
    time: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
    },
    desc: {
      fontSize: 11,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray600,
      lineHeight: 16,
    },
    divider: {
      height: 1,
      borderStyle: 'dashed',
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      marginVertical: 12,
      borderRadius: 1,
    },
    actionButton: {
      borderWidth: 1,
      borderColor: theme.colors.brandRed,
      borderRadius: 8,
      paddingVertical: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionText: {
      fontSize: 11,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.brandRed,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 40,
      backgroundColor: theme.colors.white,
    },
    emptyImage: {
      width: 200,
      height: 200,
      marginBottom: 24,
    },
    emptyTitle: {
      fontSize: 18,
      fontFamily: theme.fontfamily.poppinsBold,
      color: theme.colors.black,
      marginBottom: 8,
      textAlign: 'center',
    },
    emptyDesc: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
      textAlign: 'center',
      lineHeight: 18,
    },
    tabContainer: {
      flexDirection: 'row',
      backgroundColor: theme.colors.white,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray200,
    },
    tabButton: {
      paddingVertical: 6,
      paddingHorizontal: 16,
      borderRadius: 20,
      marginRight: 10,
      backgroundColor: theme.colors.gray100,
    },
    activeTabButton: {
      backgroundColor: theme.colors.brandGreen || '#105D38',
    },
    tabText: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.gray700,
    },
    activeTabText: {
      color: theme.colors.white,
      fontFamily: theme.fontfamily.poppinsSemiBold,
    },
    unreadBadge: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.brandRed || '#E53935',
      marginRight: 6,
    },
    unreadCard: {
      backgroundColor: '#F5F9F6',
      borderWidth: 1,
      borderColor: '#D4EAD9',
    },
  });