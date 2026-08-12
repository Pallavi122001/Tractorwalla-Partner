import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    innerContent: {
      flexGrow: 1,
      padding: 20,
      paddingTop: 10,
    },
    title: {
      marginBottom: 4,
    },
    subtitle: {
      marginBottom: 20,
      fontFamily: theme.fontfamily.poppinsRegular
    },
    form: {
      flexGrow: 1,
      marginBottom: 30,
      paddingVertical: 10,
    },
    inputContainer: {
      borderColor: theme.colors.gray300,
      borderWidth: 1,
      borderRadius: 12,
    },
    label: {
      marginTop: 15,
      marginBottom: 10,
    },
    tagContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    tag: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.gray300,
      backgroundColor: theme.colors.white,
    },
    tagSelected: {
      backgroundColor: theme.colors.brandGreen,
      borderColor: theme.colors.brandGreen,
    },
    addTag: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.colors.gray300,
      alignItems: 'center',
      justifyContent: 'center',
      borderStyle: 'dashed',
    },
    customInputContainer: {
      width: '100%',
      marginTop: 5,
    },
    customInput: {
      marginBottom: 0,
    },
    toggleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 15,
      marginBottom: 10,
    },
    button: {
      marginTop: 20,
      marginBottom: 20,
    },
    uploadBox: {
      marginBottom: 16,
    },
    bottomSheetContent: {
      paddingBottom: 20,
    },
    optionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      paddingHorizontal: 10,
      gap: 12,
    },
    optionText: {
      fontSize: 14,
      color: theme.colors.gray900,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.gray100,
      marginHorizontal: 10,
    },
    inputWithAddContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
    },
    inputWithAddWrapper: {
      flex: 1,
      width: 'auto',
      marginBottom: 0,
    },
    inlineAddBtn: {
      backgroundColor: theme.colors.brandGreen || '#105D38',
      paddingHorizontal: 16,
      height: 44,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    inlineAddBtnText: {
      color: theme.colors.white || '#ffffff',
      fontSize: 13,
      fontFamily: theme.fontfamily.poppinsSemiBold,
    },
  });
