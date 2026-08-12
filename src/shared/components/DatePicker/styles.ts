import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.colors.overlayMedium,
    },

    container: {
      flex: 1,
      justifyContent: 'flex-end',
    },

    card: {
      backgroundColor: theme.colors.white,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
    },

    drag: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.colors.gray100,
      alignSelf: 'center',
      marginBottom: 16,
    },

    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
      paddingHorizontal: 10,
    },
    navButton: {
      padding: 5,
    },
    month: {
      // styles handled by Text props
    },

    weekRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: 8,
    },

    weekText: {
      // styles handled by Text props
    },

    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },

    dayCell: {
      width: '14.28%',
      aspectRatio: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    dayTouchable: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },

    selectedDay: {
      backgroundColor: theme.colors.DeepGreen + '80', // Using a variant or transparency
    },

    todayDay: {
      borderWidth: 1,
      borderColor: theme.colors.gray300,
    },

    dayText: {
      // styles handled by Text props
    },

    selectedText: {
      color: theme.colors.white,
    },

    disabledText: {
      color: theme.colors.gray300,
    },

    rangeBackground: {
      position: 'absolute',
      width: '100%',
      height: '80%',
      backgroundColor: theme.colors.DeepGreen + '30',
    },

    button: {
      marginTop: 20,
      backgroundColor: theme.colors.DeepGreen,
      paddingVertical: 14,
      borderRadius: 24,
      alignItems: 'center',
    },

    buttonText: {
      color: theme.colors.white,
    },
  });
