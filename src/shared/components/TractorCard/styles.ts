import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.white,
      borderRadius: 16,
      padding: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.colors.borderFaint,
      elevation: 2,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    selectedContainer: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.backgroundFaint,
    },
    imageContainer: {
      width: 80,
      height: 60,
      backgroundColor: theme.colors.backgroundFaint,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    detailsContainer: {
      flex: 1,
      marginLeft: 15,
    },
    infoRow: {
      marginTop: 2,
    },
    actionContainer: {
      justifyContent: 'center',
      marginLeft: 8,
    },
    deleteButton: {
      padding: 8,
    },
    selectButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
  });
