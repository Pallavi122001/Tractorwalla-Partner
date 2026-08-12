import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.backgroundFaint,
      paddingHorizontal: 16,
    },
    sectionTitle: {
      marginBottom: 12,
    },
    listContent: {
      paddingBottom: 20,
    },
    card: {
      backgroundColor: theme.colors.white,
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    userInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    userImageContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.gray100,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    userDetails: {
      marginLeft: 12,
      flex: 1,
    },
    divider: {
      height: 1,
      backgroundColor: theme.colors.gray100,
      borderStyle: 'dashed',
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      marginBottom: 10,
    },
    earningsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    filterBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.white,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
    },
    filterText: {
      marginHorizontal: 6,
    },
    emptyContent: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 100,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.gray500,
    },
  });
