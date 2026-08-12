import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  innerContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  mainOverviewCard: {
    backgroundColor: theme.colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray200,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.gray200,
  },
  customerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  statusBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  distanceBadge: {
    backgroundColor: theme.colors.gray100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  partsSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  partsCard: {
    backgroundColor: theme.colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray200,
  },
  tractorModelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray200,
    paddingBottom: 12,
  },
  brandLogo: {
    borderRadius: 4,
  },
});
