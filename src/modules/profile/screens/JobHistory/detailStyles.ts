import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: 30,
      backgroundColor: theme.colors.backgroundFaint,
    },
    profileSection: {
      flexDirection: 'row',
      padding: 16,
      alignItems: 'center',
      backgroundColor: theme.colors.white,
      marginBottom: 10,
    },
    profileImageContainer: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: theme.colors.gray100,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    profileDetails: {
      flex: 1,
      marginLeft: 12,
    },
    nameRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      flexWrap: 'wrap',
      gap: 4,
    },
    addressText: {
      marginTop: 2,
    },
    sectionContainer: {
      marginHorizontal: 16,
      marginBottom: 16,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
      gap: 5,
    },
    shopInfoCard: {
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      marginBottom: 10,
    },
    shopHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    shopRating: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
    },
    billSummaryContainer: {
      marginHorizontal: 16,
      marginBottom: 16,
    },
  });

