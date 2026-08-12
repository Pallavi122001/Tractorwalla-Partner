import { StyleSheet } from 'react-native';

export const createStyles = (theme: any, type: string) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.55)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    card: {
      backgroundColor: theme.colors.white,
      paddingHorizontal: 20,
      paddingTop: 24,
      paddingBottom: 20,
      borderRadius: 20,
      alignItems: 'center',
      width: '88%',
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 10,
    },
    iconBadge: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor:
        type === 'reject'
          ? (theme.colors.errorRed ? theme.colors.errorRed + '18' : '#FCE8E6')
          : (theme.colors.DeepGreen ? theme.colors.DeepGreen + '18' : '#E6F4EA'),
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      marginBottom: 8,
      textAlign: 'center',
    },
    description: {
      marginBottom: 20,
      textAlign: 'center',
      lineHeight: 20,
      paddingHorizontal: 8,
    },
    actionsRow: {
      width: '100%',
      flexDirection: 'row',
      gap: 10,
    },
    cancelBtn: {
      flex: 1,
      borderColor: theme.colors.gray300 || '#E0E0E0',
    },
    confirmBtn: {
      flex: 1,
    },
  });
