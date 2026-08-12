import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.white,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 30,
    },
    formField: {
      marginBottom: 0,
    },
    label: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
      marginBottom: 8,
    },
    availabilityContainer: {
      flexDirection: 'row',
      gap: 20,
      marginTop: 8,
    },
    radioItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    radioButton: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 2,
      borderColor: theme.colors.gray300,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioButtonSelected: {
      borderColor: theme.colors.primary,
    },
    radioInner: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.primary,
    },
    radioLabel: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.textPrimary,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 12,
    },
    saveButton: {
      width: '48%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButton: {
      width: '48%',
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
