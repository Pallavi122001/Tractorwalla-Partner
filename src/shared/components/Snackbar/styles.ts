import { StyleSheet, Dimensions } from 'react-native';
const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  wrapper: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    elevation: 9999,
    alignItems: 'center',
  },

  snackbarContainer: {
    position: 'absolute',
    width: width * 0.92,
    borderRadius: 16,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',

    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },

  iconContainer: {
    marginRight: 14,
    width: 30,
    height: 30,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },

  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },

  title: {
    fontSize: 15,
  },

  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
});
