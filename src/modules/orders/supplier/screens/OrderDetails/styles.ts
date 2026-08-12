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
    headerCallIcon: {
      width: 32,
      height: 32,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
    },
    footerButtons: {
      flexDirection: 'row',
      gap: 12,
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
    timeBadge: {
      backgroundColor: theme.colors.gray800,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    mapPreviewContainer: {
      height: 120,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: theme.colors.gray100,
    },
    mapImage: {
      width: '100%',
      height: '100%',
    },
    viewMapLink: {
      position: 'absolute',
      bottom: 8,
      right: 12,
      backgroundColor: theme.colors.white90,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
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
    divider: {
      height: 1,
      backgroundColor: theme.colors.gray100,
      marginVertical: 16,
    },
    acceptBtn: {
      flex: 1,
    },
    rejectBtn: {
      flex: 1,
      borderColor: theme.colors.gray300,
    },
  });
