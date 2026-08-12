import { StyleSheet, Dimensions } from 'react-native';
import { AppTheme } from '@theme';

const { width } = Dimensions.get('window');

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: 10,
    },
    innerContent: {
      paddingHorizontal: 16,
      paddingTop: 10,
    },

    // Avatar Section
    avatarSection: {
      alignItems: 'center',
      marginBottom: 15,
    },
    avatarContainer: {
      position: 'relative',
    },
    avatarImage: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.colors.gray100,
      borderWidth: 2,
      borderColor: theme.colors.white,
    },
    cameraBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.gray50,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.colors.white,
      elevation: 4,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
    },
    changePhotoText: {
      marginTop: 12,
      color: theme.colors.AzureBlue,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      fontSize: 14,
    },

    // Section Cards
    sectionCard: {
      flexGrow: 1,
      marginBottom: 10,
      borderColor: theme.colors.gray300,
      borderWidth: 1,
      borderRadius: 16,
      paddingHorizontal: 20,
      paddingVertical: 24,
      backgroundColor: theme.colors.white
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 14,
      fontFamily: theme.fontfamily.poppinsBold,
      color: theme.colors.textPrimary,
      textTransform: 'uppercase',
      marginLeft: 8,
    },

    // Form Groups
    formGroup: {
      marginBottom: 16,
    },
    labelRow: {
      flexDirection: 'row',
      marginBottom: 6,
    },
    label: {
      fontSize: 13,
      fontFamily: theme.fontfamily.poppinsSemiBold,
      color: theme.colors.gray700,
    },
    optionalLabel: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsRegular,
      color: theme.colors.gray500,
      marginLeft: 4,
    },

    // Tags Section
    tagWrapper: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 12,
    },
    tagItem: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      backgroundColor: theme.colors.white,
    },
    tagItemSelected: {
      borderColor: theme.colors.greenBtn,
      backgroundColor: theme.colors.lightgreen,
    },
    tagText: {
      fontSize: 12,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.gray600,
    },
    tagTextSelected: {
      color: theme.colors.greenBtn,
    },
    addTagButton: {
      width: 60,
      height: 34,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Availability Radio
    radioGroup: {
      flexDirection: 'row',
      gap: 20,
      marginTop: 4,
    },
    radioItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    radioCircle: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: theme.colors.gray400,
      justifyContent: 'center',
      alignItems: 'center',
    },
    radioCircleSelected: {
      borderColor: theme.colors.greenBtn,
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.colors.greenBtn,
    },
    radioLabel: {
      fontSize: 13,
      fontFamily: theme.fontfamily.poppinsMedium,
      color: theme.colors.gray700,
    },

    // Footer
    footer: {
      flexDirection: 'row',
      // padding: 16,
      gap: 12,
      // backgroundColor: theme.colors.white,
      // borderTopWidth: 1,
      // borderTopColor: theme.colors.gray100,
    },
    saveButton: {
      flex: 1,
      backgroundColor: theme.colors.brandGreen,
    },
    cancelButton: {
      flex: 1,
      backgroundColor: theme.colors.white,
      borderWidth: 1,
      borderColor: theme.colors.gray200,
    },
    cancelButtonText: {
      color: theme.colors.gray700,
    },
    inputWithAddContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
    },
    inputWithAddWrapper: {
      flex: 1,
      width: 'auto',
      marginBottom: 0,
    },
    inlineAddBtn: {
      backgroundColor: theme.colors.brandGreen || '#105D38',
      paddingHorizontal: 16,
      height: 44,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    inlineAddBtnText: {
      color: theme.colors.white || '#ffffff',
      fontSize: 13,
      fontFamily: theme.fontfamily.poppinsSemiBold,
    }
  });
