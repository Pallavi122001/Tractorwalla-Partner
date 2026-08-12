import { StyleSheet, Dimensions } from 'react-native';
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const createStyles = (theme: any) =>
  StyleSheet.create({
    keyboardAvoidingView: {
      flex: 1,
    },
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.colors.overlay,
    },
    container: {
      width: '100%',
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: SCREEN_HEIGHT * 0.8,
      minHeight: 300,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 15,
      borderBottomWidth: 1,
    },
    title: {
      fontSize: 16,
    },
    closeButton: {
      padding: 5,
    },
    content: {
      // Removed fixed padding to allow full-width/full-height content like filters
    },
  });
