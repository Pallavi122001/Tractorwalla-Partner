import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.background || '#F8F9FB',
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingBottom: 40,
    },
    jobCard: {
      backgroundColor: theme.colors.white,
      borderRadius: 20,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.gray100 || '#EFEFEF',
      shadowColor: theme.colors.shadow || '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
    priorityTag: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.brandRedDark || '#C0213A',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      marginBottom: 12,
    },
    tagGeneral: {
      backgroundColor: theme.colors.blueLight || '#E0F2FE',
    },
    tagAdvance: {
      backgroundColor: theme.colors.iconBgYellow || '#FDF4DF',
    },
    tagText: {
      fontSize: 10,
      fontFamily: theme.fontfamily?.poppinsRegular || 'System',
    },
    jobMainInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    customerAvatar: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: theme.colors.gray100 || '#EFEFEF',
    },
    customerDetails: {
      flex: 1,
      marginLeft: 12,
    },
    customerName: {
      fontSize: 14,
      fontFamily: theme.fontfamily?.poppinsMedium || 'System',
      color: theme.colors.textPrimary,
    },
    customerId: {
      fontSize: 11,
      fontFamily: theme.fontfamily?.poppinsRegular || 'System',
      color: theme.colors.gray400 || '#9CA3AF',
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
    },
    metaText: {
      fontSize: 11,
      fontFamily: theme.fontfamily?.poppinsRegular || 'System',
      color: theme.colors.gray500 || '#8C8C8C',
      marginLeft: 4,
      flexShrink: 1,
    },
    jobMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 6,
    },
    tractorText: {
      fontSize: 11,
      fontFamily: theme.fontfamily?.poppinsBold || 'System',
      color: theme.colors.black,
      marginLeft: 4,
    },
    distanceText: {
      fontSize: 11,
      fontFamily: theme.fontfamily?.poppinsRegular || 'System',
      color: theme.colors.gray500 || '#8C8C8C',
      marginLeft: 4,
    },
    earningsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.colors.gray100 || '#EFEFEF',
    },
    earningsLabel: {
      fontSize: 12,
      fontFamily: theme.fontfamily?.poppinsRegular || 'System',
      color: theme.colors.gray500 || '#8C8C8C',
    },
    earningsAmount: {
      fontSize: 14,
      fontFamily: theme.fontfamily?.poppinsMedium || 'System',
      color: theme.colors.successDeep || '#1E633F',
    },
  });
