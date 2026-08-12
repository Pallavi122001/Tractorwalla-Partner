import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 20
  },
  title: {
    marginBottom: 20,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontfamily.poppinsMedium,
  },
  reasonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray200,
  },
});
