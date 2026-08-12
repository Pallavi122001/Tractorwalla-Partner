import { StyleSheet } from 'react-native';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      height: 500, // Fixed height for complex filter layout
      paddingBottom: 20,
    },

    searchWrapper: {
      paddingHorizontal: 16,
      paddingVertical: 10,
    },

    contentRow: {
      flex: 1,
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: theme.colors.gray100,
    },

    sidebar: {
      width: 130,
    },

    tabItem: {
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderLeftWidth: 4,
      borderLeftColor: 'transparent',
    },

    activeTab: {
      backgroundColor: theme.colors.white,
    },

    optionsContainer: {
      flex: 1,
      paddingHorizontal: 16,
      paddingVertical: 16,
      backgroundColor: theme.colors.white,
    },

    sectionTitle: {
      marginBottom: 12,
    },

    optionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },

    optionButton: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderRadius: 8,
      marginRight: 8,
      marginBottom: 8,
    },

    footer: {
      flexDirection: 'row',
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: theme.colors.gray100,
      backgroundColor: theme.colors.white,
    },

    footerButton: {
      flex: 1,
      height: 48,
      marginHorizontal: 6,
    },
  });
