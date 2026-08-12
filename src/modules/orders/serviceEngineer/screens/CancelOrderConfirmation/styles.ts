import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  content: {
    flex: 1,
    padding: 20,
  },
  reasonHeader: {
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: theme.colors.primaryRed,
    marginBottom: 24,
  },
  bannerContainer: {
    flex: 1,
    alignItems: 'center',
  },
  banner: {
    width: 352,
    height: 127,
    resizeMode: "contain"
  },
  footer: {
    gap: 12,
  },
  denyBtn: {
    borderColor: theme.colors.gray300,
  },
  keepBtn: {
    backgroundColor: theme.colors.DeepGreen,
  },
  modalBody: {
    marginBottom: 24,
  },
  modalRow: {
    marginVertical: 8,
    backgroundColor: theme.colors.backgroundFaint,
    padding: 10,
    borderRadius: 8,
  },
  warningNote: {
    backgroundColor: theme.colors.brandRedLight,
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.brandRedLight,
  },
  offlineNote: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  advanceInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  infoIcon: {
    marginRight: 8,
  },
  infoText: {
    flex: 1,
    lineHeight: 16,
    paddingLeft: 5
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
  },
});
