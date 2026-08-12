import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      marginBottom: 10,
      paddingHorizontal: 15,
      width: '100%',
    },
    stepperRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'relative',
      width: '100%',
    },
    connectingLine: {
      position: 'absolute',
      height: 1.5,
      backgroundColor: theme.colors.brandGreen || '#105D38',
      left: 13, // center of first step circle
      right: 13, // center of last step circle
      top: '50%',
      transform: [{ translateY: -0.75 }],
      zIndex: -1,
    },
    stepCircle: {
      width: 26,
      height: 26,
      borderRadius: 13,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1.5,
    },
    completedCircle: {
      backgroundColor: theme.colors.brandGreen || '#105D38',
      borderColor: theme.colors.brandGreen || '#105D38',
    },
    activeCircle: {
      backgroundColor: theme.colors.brandGreen || '#105D38',
      borderColor: theme.colors.brandGreen || '#105D38',
    },
    inactiveCircle: {
      backgroundColor: '#F7FAF7', // slightly off-white green background or white
      borderColor: theme.colors.brandGreen || '#105D38',
    },
  });
