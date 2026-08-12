import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    serviceCard: {
      flexDirection: 'row',
      backgroundColor: theme.colors.white,
      marginBottom: 10,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.borderFaint,
      borderRadius: 12
    },
    serviceLeft: {
      flex: 1,
      paddingRight: 10,
      marginLeft: 10,
    },
    serviceTitle: {
      marginBottom: 8,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    bulletText: {
      flex: 1,
      marginLeft: 10,
    },
    kitFooter: {
      flexDirection: 'column',
      alignItems: 'flex-start',
      marginTop: 10,
    },
    ratingText: {
      marginRight: 8,
    },
    price: {
      // Handled by Text
    },
    mrp: {
      textDecorationLine: 'line-through',
      marginLeft: 6,
    },
    serviceRight: {
      width: 100,
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    imageContainer: {
      width: 90,
      height: 80,
      borderRadius: 8,
      overflow: 'hidden',
      marginBottom: 8,
    },
    serviceImage: {
      width: '100%',
      height: '100%',
    },
    bookBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.brandGreenFaint,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      borderWidth: 1.2,
      borderColor: theme.colors.successDeep,
    },
    bookText: {
      marginLeft: 4,
    },
    imageContainerAdded: {
      // borderWidth: 2,
      // borderColor: '#2563EB',
    },
    noImageBox: {
      width: 90,
      height: 80,
      borderRadius: 8,
      backgroundColor: theme.colors.gray100,
      borderWidth: 1,
      borderColor: theme.colors.borderFaint,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    addedBadge: {
      backgroundColor: theme.colors.brandGreenFaint,
      borderColor: theme.colors.successDeep,
      borderWidth: 1,
    },
    addedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    addedCircle: {
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: theme.colors.successDeep,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addedText: {
      fontFamily: theme.fontfamily.poppinsMedium,
    },
    qtyContainer: {
      marginTop: 4,
      alignSelf: 'center',
    },
    quantitySelector: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.brandGreenFaint,
      borderRadius: 8,
      paddingVertical: 4,
      paddingHorizontal: 8,
      width: '100%',
      borderWidth: 1,
      borderColor: theme.colors.successDeep,
    },
    qtyBtn: {
      width: 28,
      height: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

