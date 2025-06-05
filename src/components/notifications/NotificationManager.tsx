import React, { useState, useEffect } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { useWebSocket } from '../../hooks/useWebSocket';
import NotificationToast from './NotificationToast';
import type { NotificationItem } from '../../types/interfaces';

const NotificationManager: React.FC = () => {
  const { notifications, markAsRead } = useNotifications();
  const { isConnected } = useWebSocket();
  const [currentToast, setCurrentToast] = useState<NotificationItem | null>(null);
  const [toastQueue, setToastQueue] = useState<NotificationItem[]>([]);

  // Monitor for new notifications and add them to queue
  useEffect(() => {
    if (notifications.length > 0) {
      const latestNotification = notifications[0];
      
      // Only show toast for unread notifications
      if (!latestNotification.read) {
        setToastQueue(prev => {
          // Avoid duplicates
          if (prev.some(item => item.id === latestNotification.id)) {
            return prev;
          }
          return [...prev, latestNotification];
        });
      }
    }
  }, [notifications]);

  // Process toast queue
  useEffect(() => {
    if (!currentToast && toastQueue.length > 0) {
      const nextToast = toastQueue[0];
      setCurrentToast(nextToast);
      setToastQueue(prev => prev.slice(1));
    }
  }, [currentToast, toastQueue]);

  const handleToastClose = () => {
    setCurrentToast(null);
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsRead(notificationId);
  };

  // Don't render anything if not connected or no notifications
  if (!isConnected && !currentToast) {
    return null;
  }

  return (
    <NotificationToast
      notification={currentToast}
      onClose={handleToastClose}
      onMarkAsRead={handleMarkAsRead}
      autoHide={true}
      delay={5000}
    />
  );
};

export default NotificationManager;
