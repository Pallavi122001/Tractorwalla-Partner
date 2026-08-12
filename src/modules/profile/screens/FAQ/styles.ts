import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.backgroundFaint,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 32,
    },
    faqCard: {
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.colors.borderFaint || '#EBEBEB',
      overflow: 'hidden',
      elevation: 1,
      shadowColor: theme.colors.black,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    faqHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 16,
    },
    questionText: {
      flex: 1,
      fontSize: 14,
      fontFamily: theme.fontfamily?.poppinsMedium || 'Poppins-Medium',
      color: theme.colors.gray800 || '#333333',
      lineHeight: 20,
      marginRight: 8,
    },
    iconWrapper: {
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    faqAnswerContainer: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderFaint || '#F2F2F2',
      paddingHorizontal: 16,
      paddingVertical: 14,
      backgroundColor: '#FAFDFB',
    },
    answerText: {
      fontSize: 13,
      fontFamily: theme.fontfamily?.poppinsRegular || 'Poppins-Regular',
      color: theme.colors.gray600 || '#666666',
      lineHeight: 20,
    },
  });
