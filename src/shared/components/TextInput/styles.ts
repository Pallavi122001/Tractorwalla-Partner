import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      marginBottom: 5,
    },
    label: {
      marginBottom: 4,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 10,
      paddingHorizontal: 12,
    },
    input: {
      flex: 1,
      paddingVertical: 0,
      textAlignVertical: 'center',
      fontSize: 13,
    },
    leftIcon: {
      marginRight: 8,
    },
    rightIcon: {
      marginLeft: 8,
    },
    countryCodeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      height: '100%',
      borderRightWidth: 1.5,
      borderRightColor: theme.colors.gray100,
      paddingRight: 10,
      marginRight: 10,
    },
    flag: {
      width: 25,
      height: 15,
      borderRadius: 2,
    },
    countryCodeText: {
      marginLeft: 8,
      fontSize: 13,
      color: theme.colors.textPrimary,
    },
    errorText: {
      marginTop: 4,
    },
  });
