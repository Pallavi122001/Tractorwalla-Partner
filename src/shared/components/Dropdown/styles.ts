import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      width: '100%',
      marginBottom: 12,
    },

    label: {
      marginBottom: 4,
      fontSize: 13,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.textPrimary,
    },

    button: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.white,
      borderRadius: 10,
      paddingHorizontal: 12,
      height: 44,
      borderWidth: 1.5,
      borderColor: theme.colors.borderLight,
    },

    leftIcon: {
      marginRight: 6,
    },

    buttonText: {
      flex: 1,
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.textPrimary,
    },

    placeholderText: {
      color: theme.colors.gray400,
    },

    arrowUp: {
      transform: [{ rotate: '180deg' }],
    },

    backdrop: {
      ...StyleSheet.absoluteFill,
    },

    dropdownMenu: {
      position: 'absolute',
      backgroundColor: theme.colors.white,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
      elevation: 5,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.1,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
      maxHeight: 300,
      overflow: 'hidden',
    },

    dropdownItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray100,
    },

    dropdownItemActive: {
      backgroundColor: theme.colors.brandRedLight,
    },

    dropdownItemText: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray800,
    },

    dropdownItemTextActive: {
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.brandRedDark,
    },

    activeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.brandRedDark,
    },

    errorText: {
      marginTop: 4,
      fontSize: 12,
      color: theme.colors.error,
    },
    searchContainer: {
      padding: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray100,
    },
    searchInput: {
      height: 40,
      backgroundColor: theme.colors.gray50,
      borderRadius: 8,
      paddingHorizontal: 12,
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.textPrimary,
    },
  });
