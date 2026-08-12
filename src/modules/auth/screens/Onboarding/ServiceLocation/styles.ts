import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    innerContent: {
      flexGrow: 1,
      padding: 20,
      paddingTop: 10,
    },
    title: {
      marginBottom: 4,
    },
    subtitle: {
      marginBottom: 16,
    },
    searchInputContainer: {
      marginBottom: 12,
    },
    mapContainer: {
      height: 250,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    },
    map: {
      ...StyleSheet.absoluteFill,
    },
    pinAnchor: {
      position: 'absolute',
      zIndex: 1,
      marginBottom: 35, // Adjust for pin height
    },
    addressCard: {
      padding: 16,
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      marginBottom: 30,
    },
    addressInner: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    addressTextWrap: {
      flex: 1,
    },
    addressTitle: {
      fontFamily: theme.fontfamily.poppinsSemiBold,
      fontSize: 14,
      color: theme.colors.black,
      marginBottom: 4,
    },
    addressSubtitle: {
      fontFamily: theme.fontfamily.poppinsRegular,
      fontSize: 12,
      color: theme.colors.gray600,
      lineHeight: 18,
    },
    addressLoadRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
    },
    addressLoadText: {
      fontFamily: theme.fontfamily.poppinsRegular,
      fontSize: 12,
      color: theme.colors.gray500,
    },
    currentLocationBtn: {
      flexDirection: 'row',
      padding: 15,
      paddingVertical: 8,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.black,
      borderRadius: 25,
      marginTop: 16,
    },
    locationIcon: {
      marginRight: 6,
    },
    button: {
      marginBottom: 10,
    },
    footerNote: {

    }
  });
