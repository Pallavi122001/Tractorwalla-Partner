import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: 20,
    position: 'relative',
  },
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    color: 'transparent',
    opacity: 0.01,
    zIndex: 2,
  },
  inputBox: {
    width: 38,
    height: 44,
    borderWidth: 1.5,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    marginVertical: 2,
  },
  inputText: {
    fontSize: 20,
    textAlign: 'center',
    includeFontPadding: false,
  },
  cursor: {
    width: 2,
    height: 20,
    borderRadius: 1,
  },
});
