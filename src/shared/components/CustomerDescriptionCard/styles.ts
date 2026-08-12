import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) => StyleSheet.create({
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray100,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    marginLeft: 8,
    fontFamily: theme.fontfamily.poppinsMedium,
  },
  description: {
    lineHeight: 20,
    fontStyle: 'italic',
    fontFamily: theme.fontfamily.poppinsRegular,
  },
});
