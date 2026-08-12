import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 40,
      justifyContent: "center",
    },
    illustrationContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: 20,
    },
    textSection: {
      marginBottom: 20,
    },
    roleSelector: {
      flexDirection: 'row',
      backgroundColor: theme.colors.white,
      borderRadius: 40,
      padding: 5,
      marginHorizontal: 0,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 5,
    },
    roleButton: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 8,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 35,
    },
    activeRoleButton: {
      backgroundColor: theme.colors.DeepGreen,
    },

    roleText: {
      fontSize: 13,
      color: theme.colors.textPrimary,
      fontFamily: theme.fontfamily.poppinsMedium,
      textAlign: 'center',
    },
    activeRoleText: {
      color: theme.colors.white,
      fontFamily: theme.fontfamily.poppinsMedium,
      fontSize: 13,
      textAlign: 'center',
    },
    instructionText: {
      fontSize: 10,
      color: theme.colors.gray500,
      textAlign: 'center',
      marginBottom: 10,
      lineHeight: 18,
      fontFamily: theme.fontfamily.poppinsRegular,
    },
    inputCard: {
      backgroundColor: theme.colors.white,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
      elevation: 4,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },

    button: {
      marginTop: 20,
    },
    footerContainer: {
      backgroundColor: theme.colors.background,
      borderTopWidth: 0,
      paddingBottom: 20,
    },
    agreementText: {
      fontSize: 12,
      color: theme.colors.gray500,
      textAlign: 'center',
      lineHeight: 18,
    },
  });
