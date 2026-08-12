import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
  },
  warningBox: {
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 10,
  },
  title: {
    marginBottom: 8,
  },
  detailsBox: {
    backgroundColor: theme.colors.backgroundTertiary || '#F8FAFC',
    borderWidth: 1,
    borderColor: theme.colors.gray300 || '#E2E8F0',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  subtitle: {
    lineHeight: 18,
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 10,
  },
  backHomeBtn: {
    flex: 1,
    borderColor: theme.colors.gray300,
    backgroundColor: theme.colors.white,
    borderRadius: 12,
  },
  viewEarningsBtn: {
    flex: 1,
    backgroundColor: theme.colors.DeepGreen || theme.colors.brandGreen || '#105D38',
    borderRadius: 12,
  },
});
