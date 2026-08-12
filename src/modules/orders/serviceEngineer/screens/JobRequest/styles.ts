import { StyleSheet } from 'react-native';
import { AppTheme } from '@theme';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    innerContent: {
      padding: 16,
      paddingBottom: 0,
    },
    headerCallIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
    },
    footerButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    mainOverviewCard: {
      backgroundColor: theme.colors.white,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
    },
    priorityTag: {
      backgroundColor: theme.colors.blueLight,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 20,
      alignSelf: 'flex-start',
      marginBottom: 12,
    },
    customerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.colors.gray100,
    },
    customerInfo: {
      flex: 1,
      marginLeft: 12,
    },
    distanceBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.gray50,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: theme.colors.gray100,
    },
    mapPreviewContainer: {
      height: 120,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: theme.colors.gray100,
    },
    mapImage: {
      width: '100%',
      height: '100%',
    },
    viewMapLink: {
      position: 'absolute',
      bottom: 8,
      right: 12,
      backgroundColor: theme.colors.white90,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    sectionHeader: {
      marginBottom: 12,
    },
    earningsCard: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      backgroundColor: theme.colors.paleGreen,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.DeepGreen,
      marginBottom: 20,
    },
    acceptBtn: {
      flex: 1,
      backgroundColor: theme.colors.DeepGreen,
    },
    rejectBtn: {
      flex: 1,
      borderColor: theme.colors.gray300,
    },
  });
