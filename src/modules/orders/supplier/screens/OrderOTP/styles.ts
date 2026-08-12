import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  innerContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20
    // justifyContent: 'center',
  },
  centerContent: {
    alignItems: 'center',
  },
  successIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.successDeep + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  thankYouText: {
    marginBottom: 8,
  },
  successSubTitle: {
    marginBottom: 10,
  },
  otpLabel: {
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  otpContainer: {
    marginBottom: 40,
    width: '100%',
  },
  completeBtn: {
    width: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.white,
    width: '85%',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  modalIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.successDeep + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalDesc: {
    marginVertical: 12,
  },
  viewEarningsBtn: {
    backgroundColor: theme.colors.DeepGreen,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    justifyContent: 'center',
    marginTop: 8,
  }
});
