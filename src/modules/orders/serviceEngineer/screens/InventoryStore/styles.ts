import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    headerExtension: {
      backgroundColor: theme.colors.DeepGreen,
      paddingBottom: 16,
    },
    searchWrapper: {
      paddingHorizontal: 16,
    },
    searchInput: {
      backgroundColor: theme.colors.white,
      height: 48,
    },
    listContent: {
      paddingBottom: 100,
    },
    sectionHeader: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: theme.colors.background,
    },
    sectionTitle: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.error,
    },
    cardMargin: {
      marginHorizontal: 16,
      marginBottom: 12,
    },
    footer: {
      position: 'absolute',
      bottom: 24,
      left: 16,
      right: 16,
      backgroundColor: theme.colors.DeepGreen,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 12,
      borderRadius: 12,
      elevation: 5,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    footerLeft: {
      flex: 1,
    },
    addJobButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.1)',
      paddingHorizontal: 16,
      paddingVertical: 5,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
    },
    filterChipsScroll: {
      paddingHorizontal: 16,
      marginTop: 10,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.15)',
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginRight: 8,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.25)',
    },
    chipText: {
      fontSize: 12,
      color: theme.colors.white,
      fontFamily: theme.fontfamily.poppinsMedium,
      marginRight: 6,
    },
    chipCloseText: {
      fontSize: 16,
      color: theme.colors.white,
      fontFamily: theme.fontfamily.poppinsBold,
      lineHeight: 16,
    },
  });
