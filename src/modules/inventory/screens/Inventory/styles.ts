import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      backgroundColor: theme.colors.DeepGreen,
    },
    searchContainer: {
      paddingHorizontal: 16,
      marginTop: 10,
      zIndex: 10,
    },
    listContent: {
      paddingBottom: 60,
      flexGrow: 1,
    },
    sectionHeader: {
      paddingHorizontal: 16,
      paddingVertical: 5,
      backgroundColor: theme.colors.background,
    },
    sectionTitle: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.error,
    },
    card: {
      backgroundColor: theme.colors.white,
      marginHorizontal: 16,
      marginBottom: 12,
      borderRadius: 12,
      padding: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    cardInfo: {
      flex: 1,
      marginRight: 10,
    },
    partName: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    partDetailText: {
      fontSize: 11,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray600,
      lineHeight: 16,
    },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      gap: 6,
    },
    currentPrice: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsBold,
      color: theme.colors.textPrimary,
    },
    oldPrice: {
      fontSize: 11,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray400,
      textDecorationLine: 'line-through',
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      backgroundColor: theme.colors.gray50,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 20,
      alignSelf: 'flex-start',
      gap: 4,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    statusText: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsMedium,
    },
    cardRight: {
      alignItems: 'flex-end',
      justifyContent: 'space-between',
    },
    imageContainer: {
      width: 80,
      height: 60,
      alignItems: 'center',
      justifyContent: 'center',
    },
    partImage: {
      width: 80,
      height: 60,
      resizeMode: 'contain',
    },
    actionButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    footer: {
      backgroundColor: theme.colors.white,
      padding: 15
    },
    addButton: {
      backgroundColor: theme.colors.DeepGreen,
      height: 50,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    addButtonText: {
      color: theme.colors.white,
      fontSize: 16,
      fontFamily: theme.fontfamily.poppinsSemiBold,
    },
    // Delete Modal Styles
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
