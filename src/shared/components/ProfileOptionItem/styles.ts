import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
    },
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      paddingHorizontal: 16,
    },
    leftContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconContainer: {
      width: 30,
      height: 30,
      borderRadius: 50,
      backgroundColor: theme.colors.backgroundTertiary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },
    chevronIcon: {
      // Styling for chevron if needed
    },
    bottomLine: {
      height: 1,
      backgroundColor: theme.colors.gray200,
      marginHorizontal: 16,
    }
  });
