import React, { useState, useCallback } from 'react';
import { FlatList, Image } from 'react-native';
import { View, Text, ScreenWrapper, SecondaryHeader, TouchableOpacity, Shimmer, Loader } from '@components';
import { createStyles } from './styles';
import { useTheme } from '@theme';
import { NoNotificationsImage } from '@assets/images';
import { formatFullDateTime, resolveNotificationTarget } from '@utils';
import {
  useNotifications,
  useUnreadNotificationCount,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
} from '@hooks';

const NotificationItem = ({ item, onItemPress }: { item: any; onItemPress: (item: any) => void }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const isRead = item.isRead ?? item.read ?? true;
  const title = item.title || item.message || 'Notification';
  const desc = item.desc || item.body || (item.title ? item.message : '');
  const displayTime = formatFullDateTime(item.createdAt) || item.time || '';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onItemPress(item)}
      style={[styles.card, !isRead && styles.unreadCard]}
    >
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
          {!isRead && <View style={styles.unreadBadge} />}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>
        {!!displayTime && <Text style={styles.time}>{displayTime}</Text>}
      </View>
      {!!desc && <Text style={styles.desc}>{desc}</Text>}

      {item.action && (
        <>
          <View style={styles.divider} />
          <View style={styles.actionButton}>
            <Text style={styles.actionText}>{item.action}</Text>
          </View>
        </>
      )}
    </TouchableOpacity>
  );
};

const NotificationScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');

  const { notifications, isLoading, refetch, isRefetching } = useNotifications({
    unread: activeTab === 'unread',
  });
  const { data: unreadCount = 0 } = useUnreadNotificationCount();

  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();

  const handleItemPress = useCallback(
    (item: any) => {
      const notificationId = item._id || item.id;
      const isRead = item.isRead ?? item.read ?? true;

      if (notificationId && !isRead) {
        markAsReadMutation.mutate(notificationId);
      }

      const target = resolveNotificationTarget(item, notifications);
      if (target.screen) {
        navigation.navigate(target.screen, target.params);
      }
    },
    [markAsReadMutation, navigation, notifications]
  );

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Image source={NoNotificationsImage} style={styles.emptyImage} resizeMode="contain" />
      <Text style={styles.emptyTitle}>
        {activeTab === 'unread' ? 'No Unread Notifications' : 'No Notifications Yet'}
      </Text>
      <Text style={styles.emptyDesc}>
        {activeTab === 'unread'
          ? 'You have caught up with all your notifications!'
          : 'You’ll see updates about requests, orders, and payments here'}
      </Text>
    </View>
  );

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title="Notifications"
        onBack={() => navigation.goBack()}
        renderRight={() => (
          <TouchableOpacity
            style={[styles.headerRight, markAllAllIsPending(markAllAsReadMutation) && { opacity: 0.6 }]}
            onPress={handleMarkAllAsRead}
            disabled={markAllAsReadMutation.isPending}
          >
            <Text style={styles.headerRightText}>Mark all as read</Text>
          </TouchableOpacity>
        )}
        backgroundColor={theme.colors.YellowLight}
      />

      {/* Filter Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'all' && styles.activeTabButton]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>All</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'unread' && styles.activeTabButton]}
          onPress={() => setActiveTab('unread')}
        >
          <Text style={[styles.tabText, activeTab === 'unread' && styles.activeTabText]}>
            Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        {isLoading && !isRefetching ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Loader visible inline message="Loading notifications..." color={theme.colors.DeepGreen} />
          </View>
        ) : (

          <FlatList
            data={notifications}
            keyExtractor={(item, index) => item._id || item.id || `notif-${index}`}
            renderItem={({ item }) => (
              <NotificationItem item={item} onItemPress={handleItemPress} />
            )}
            ListEmptyComponent={renderEmpty}
            contentContainerStyle={
              notifications.length === 0
                ? { flexGrow: 1, justifyContent: 'center' }
                : { padding: 16 }
            }
            showsVerticalScrollIndicator={false}
            refreshing={isRefetching}
            onRefresh={refetch}
          />
        )}
      </View>

    </ScreenWrapper>
  );
};


const markAllAllIsPending = (mutation: any) => mutation?.isPending ?? false;

export default NotificationScreen;