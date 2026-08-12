import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    tabContainer: {
      flexDirection: 'row',
      padding: 16,
      paddingTop: 10,
      gap: 12,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 20,
      alignItems: 'center',
      backgroundColor: theme.colors.white,
    },
    activeTab: {
      backgroundColor: theme.colors.brandRedDark,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    infoBox: {
      backgroundColor: theme.colors.YellowLight,
      marginHorizontal: 16,
      padding: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.GoldenYellow,
    },
    form: {
      padding: 16,
      gap: 10,
    },
    checkboxRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 10,
      gap: 10,
    },
    checkbox: {
      width: 18,
      height: 18,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.colors.gray300,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checked: {
      backgroundColor: theme.colors.successDeep,
      borderColor: theme.colors.successDeep,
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
    inlineDropdown: {
      position: 'absolute',
      top: 68,
      left: 0,
      right: 0,
      backgroundColor: theme.colors.white,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
      elevation: 6,
      shadowColor: theme.colors.shadow || '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      maxHeight: 200,
      zIndex: 9999,
      overflow: 'hidden',
    },
    inlineDropdownItem: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray100,
    },
  });
