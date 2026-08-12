import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: theme.colors.white,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    width: '85%',
  },
  successIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.DeepGreen + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  thankYouText: {
    marginBottom: 5,
  },
  successSubTitle: {
    marginBottom: 15,
  },
  otpLabel: {
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 25,
  },
  otpBox: {
    width: 40,
    height: 45,
    borderWidth: 1,
    borderColor: theme.colors.gray200,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    // Add subtle shadow
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  continueBtn: {
    backgroundColor: theme.colors.DeepGreen,
    width: '100%',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
});
