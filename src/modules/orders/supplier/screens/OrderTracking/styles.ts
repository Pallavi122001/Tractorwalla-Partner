import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    innerContent: {
      padding: 16,
      paddingBottom: 20,
    },
    headerRejectBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.brandRedLight,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.errorRed,
    },
    mainOverviewCard: {
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
    },
    customerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.colors.gray100,
    },
    customerInfo: {
      flex: 1,
      marginLeft: 12,
    },
    statusBadges: {
      flexDirection: 'row',
      marginTop: 4,
      gap: 8,
    },
    distanceBadge: {
      backgroundColor: theme.colors.gray50,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
    },
    timeBadge: {
      backgroundColor: theme.colors.gray100,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
    },
    callBtn: {
      height: 44,
    },
    sectionHeader: {
      marginBottom: 12,
    },
    partsSection: {
      marginBottom: 20,
    },
    partsCard: {
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
    },
    tractorModelHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.gray100,
    },
    brandLogo: {
      width: 24,
      height: 24,
      marginRight: 8,
      resizeMode: 'contain',
    },
    partGroup: {
      marginTop: 12,
    },
    partItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
    },
    checkbox: {
      width: 16,
      height: 16,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.colors.gray300,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxChecked: {
      backgroundColor: theme.colors.successDeep,
      borderColor: theme.colors.successDeep,
    },
    partFooter: {
      marginTop: 12,
    },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    smallBrandLogo: {
      width: 16,
      height: 16,
      marginRight: 4,
      resizeMode: 'contain',
    },
    priceInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    handedOverBtn: {
      backgroundColor: theme.colors.DeepGreen,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    modalContainer: {
      width: '100%',
      backgroundColor: theme.colors.white,
      borderRadius: 16,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 5,
    },
    modalTitle: {
      marginBottom: 8,
    },
    modalLabel: {
      marginBottom: 12,
    },
    reasonInput: {
      borderWidth: 1,
      borderRadius: 8,
      padding: 12,
      height: 100,
      textAlignVertical: 'top',
      fontSize: 14,
      marginBottom: 20,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    modalButton: {
      flex: 1,
      height: 44,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalCancelBtn: {
      borderWidth: 1,
      backgroundColor: theme.colors.white,
    },
  });
