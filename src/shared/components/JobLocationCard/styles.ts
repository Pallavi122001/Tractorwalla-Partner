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
  address: {
    lineHeight: 18,
    marginBottom: 12,
    fontFamily: theme.fontfamily.poppinsRegular,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray100,
    paddingTop: 12,
  },
  mapsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  mapsText: {
    marginLeft: 4,
    fontFamily: theme.fontfamily.poppinsMedium,
  },
});
