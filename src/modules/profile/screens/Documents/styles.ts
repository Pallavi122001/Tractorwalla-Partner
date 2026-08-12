import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    innerContent: {
      paddingHorizontal: 20,
      paddingBottom: 80,
    },
    mainCard: {
      flexGrow: 1,
      marginBottom: 30,
      borderColor: theme.colors.gray300,
      borderWidth: 1,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: theme.colors.white
    },
    docItem: {
      flexDirection: 'column',
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      marginBottom: 12,
    },
    docTopSection: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    docBottomSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    iconContainer: {
      width: 20,
      height: 20,
      borderRadius: 10,
      // backgroundColor: theme.colors.gray100,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    docInfo: {
      flex: 1,
    },
    docTitle: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    requiredStar: {
      color: theme.colors.primaryRed,
    },
    docSubtitle: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
      marginTop: 2,
    },
    viewButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.iconBgYellow,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 8,
      gap: 6,
    },
    viewText: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    fileNameText: {
      fontSize: 10,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray400,
      marginTop: 2,
    },
  });
