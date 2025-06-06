import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './store';
import {
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
  clearAllNotifications,
} from '../store/slices/notificationsSlice';
import type { NotificationItem } from '../types/interfaces';

export const useNotifications = () => {
  const dispatch = useAppDispatch();
  const { notifications, unreadCount } = useAppSelector(state => state.notifications);

  // Mark single notification as read
  const markAsRead = useCallback((notificationId: string) => {
    dispatch(markNotificationAsRead(notificationId));
  }, [dispatch]);

  // Mark all notifications as read
  const markAllAsRead = useCallback(() => {
    dispatch(markAllNotificationsAsRead());
  }, [dispatch]);

  // Remove single notification
  const removeNotificationById = useCallback((notificationId: string) => {
    dispatch(removeNotification(notificationId));
  }, [dispatch]);

  // Clear all notifications
  const clearAll = useCallback(() => {
    dispatch(clearAllNotifications());
  }, [dispatch]);

  // Get recent notifications (last N)
  const getRecentNotifications = useCallback((count: number = 10): NotificationItem[] => {
    return notifications.slice(0, count);
  }, [notifications]);

  // Get unread notifications
  const getUnreadNotifications = useCallback((): NotificationItem[] => {
    return notifications.filter((notification: NotificationItem) => !notification.read);
  }, [notifications]);

  // Get notifications by type
  const getNotificationsByType = useCallback((type: string): NotificationItem[] => {
    return notifications.filter((notification: NotificationItem) => notification.type === type);
  }, [notifications]);

  // Check if there are any unread notifications
  const hasUnread = unreadCount > 0;

  return {
    // Data
    notifications,
    unreadCount,
    hasUnread,
    
    // Actions
    markAsRead,
    markAllAsRead,
    removeNotificationById,
    clearAll,
    
    // Getters
    getRecentNotifications,
    getUnreadNotifications,
    getNotificationsByType,
  };
};

export default useNotifications;
