import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 10,
      paddingTop: 20,
      // backgroundColor: theme.colors.white,
    },
    logoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    brandText: {
      marginLeft: 10,
      letterSpacing: 0.5,
      color: theme.colors.black,
    },
  });
