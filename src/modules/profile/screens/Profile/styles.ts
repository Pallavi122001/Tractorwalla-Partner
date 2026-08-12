import { StyleSheet, Dimensions } from 'react-native';
import { AppTheme } from '@theme';

const { width } = Dimensions.get('window');

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    headerBackground: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 60,
      backgroundColor: theme.colors.DeepGreen,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    },
    scrollContent: {
      paddingBottom: 15,
    },

    // User Info Card
    userInfoCard: {
      backgroundColor: theme.colors.white,
      marginHorizontal: 16,
      marginTop: 20,
      borderRadius: 16,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 5,
    },
    avatarContainer: {
      width: 60,
      height: 60,
      borderRadius: 30,
      overflow: 'hidden',
      backgroundColor: theme.colors.gray100,
      marginRight: 16,
    },
    avatar: {
      width: '100%',
      height: '100%',
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      fontSize: 15,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },
    userMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
      gap: 4,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
      gap: 4,
      marginRight: 5
    },
    storeName: {
      marginTop: 4,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    onlineStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    onlineText: {
      fontSize: 12,
      color: theme.colors.greenBtn,
      fontFamily: theme.fontfamily.poppinsMedium,
    },

    // Menu Sections
    sectionCard: {
      backgroundColor: theme.colors.white,
      marginHorizontal: 16,
      marginTop: 10,
      borderRadius: 12,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 5,
      elevation: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingBottom: 7,
      paddingHorizontal: 16,
    },
    accentLine: {
      position: 'absolute',
      left: -1,
      width: 2,
      height: 30,
      backgroundColor: theme.colors.primaryRed,
      borderTopRightRadius: 4,
      borderBottomRightRadius: 4,
    },
    sectionTitle: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.textPrimary,
    },

    // Social Section
    socialCard: {
      backgroundColor: theme.colors.white,
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 12,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 5,
      elevation: 2,
    },
    socialGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 4,
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    socialItem: {
      alignItems: 'center',
      width: (width - 64) / 4,
    },
    socialIconWrapper: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.neutral50,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6,
    },
    socialLabel: {
      fontSize: 11,
      color: theme.colors.gray600,
      fontFamily: theme.fontfamily.poppinsRegular,
    },
  });
