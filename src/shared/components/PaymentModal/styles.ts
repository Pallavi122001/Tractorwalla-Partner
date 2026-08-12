import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  modalContent: {
    padding: 10,
    paddingVertical: 0
  },
  payLabel: {
    marginBottom: 10,
  },
  paymentMethodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderWidth: 1,
    borderColor: theme.colors.success,
    borderRadius: 12,
    marginBottom: 30,
  },
  paymentMethodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  razorpayIconPlaceholder: {
    width: 30,
    height: 30,
    backgroundColor: theme.colors.AzureBlue,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  paymentMethodName: {
  },
  radioOuterActive: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInnerActive: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  modalActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  successOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContent: {
    backgroundColor: theme.colors.white,
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    width: '80%',
  },
  successIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: {
  },
  successSubTitle: {
  },
});
