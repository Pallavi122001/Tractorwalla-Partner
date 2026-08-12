import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      padding: 20,
      paddingTop: 10,
    },
    title: {
      marginBottom: 4,
    },
    subtitle: {
      marginBottom: 20,
    },
    search: {
      marginBottom: 20,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 30,
    },
    brandItem: {
      width: '23%',
      aspectRatio: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 18,
      paddingBottom: 6,
      paddingHorizontal: 4,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: theme.colors.gray100 || '#EBEBEB',
      backgroundColor: theme.colors.white || '#FFFFFF',
      position: 'relative',
    },
    brandSelected: {
      borderColor: theme.colors.brandGreen || '#105D38',
      backgroundColor: (theme.colors.brandGreen || '#105D38') + '10',
    },
    checkBadge: {
      position: 'absolute',
      top: -6,
      right: -6,
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: theme.colors.brandGreen || '#105D38',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
    },
    iconContainer: {
      width: '100%',
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    brandName: {
      fontSize: 11,
      color: theme.colors.textPrimary,
      textAlign: 'center',
      width: '100%',
    },
    button: {
      marginTop: 20,
      marginBottom: 10,
    },
    // Modal Styles
    modalOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      zIndex: 1000,
    },
    modalContainer: {
      backgroundColor: theme.colors.white,
      width: '100%',
      borderRadius: 20,
      padding: 24,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.2,
      shadowRadius: 20,
      elevation: 10,
    },
    modalTitle: {
      marginBottom: 8,
    },
    modalSubtitle: {
      marginBottom: 20,
    },
    modalInput: {
      marginBottom: 24,
    },
    customBrandsContainer: {
      marginBottom: 20,
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.colors.gray50 || '#F9F9F9',
    },
    customBrandsTitle: {
      marginBottom: 8,
      color: theme.colors.gray800,
    },
    customBrandsList: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    customBrandChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.brandGreen || '#105D38',
      backgroundColor: (theme.colors.brandGreen || '#105D38') + '08',
    },
    customBrandRemove: {
      marginLeft: 4,
      paddingHorizontal: 4,
    },
  });
