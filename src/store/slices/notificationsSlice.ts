import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type {
  NotificationsState,
  NotificationItem,
  PromotionNotificationMessage,
  PersonalPromotionMessage,
  OrderStatusNotificationMessage
} from '../../types/interfaces';

const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  webSocket: {
    connected: false,
    connecting: false,
    error: null,
    activeConnections: 0,
  },
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // WebSocket connection state
    setWebSocketConnecting: (state) => {
      console.log('🔄 Redux: Setting WebSocket state to connecting');
      state.webSocket.connecting = true;
      state.webSocket.connected = false;
      state.webSocket.error = null;
    },
    
    setWebSocketConnected: (state, action: PayloadAction<{ activeConnections: number }>) => {
      console.log('🟢 Redux: Setting WebSocket state to connected with activeConnections:', action.payload.activeConnections);
      state.webSocket.connected = true;
      state.webSocket.connecting = false;
      state.webSocket.error = null;
      state.webSocket.activeConnections = action.payload.activeConnections;
    },
    
    setWebSocketDisconnected: (state, action: PayloadAction<{ reason: string }>) => {
      console.log('🔴 Redux: Setting WebSocket state to disconnected with reason:', action.payload.reason);
      state.webSocket.connected = false;
      state.webSocket.connecting = false;
      state.webSocket.error = action.payload.reason;
      state.webSocket.activeConnections = 0;
    },
    
    setWebSocketError: (state, action: PayloadAction<{ error: string }>) => {
      console.log('🔴 Redux: Setting WebSocket error:', action.payload.error);
      state.webSocket.connected = false;
      state.webSocket.connecting = false;
      state.webSocket.error = action.payload.error;
      state.webSocket.activeConnections = 0;
    },

    // Notifications management
    addNotification: (state, action: PayloadAction<NotificationItem>) => {
      // Add notification to the beginning of the array
      state.notifications.unshift(action.payload);
      
      // Keep only the last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50);
      }
      
      // Update unread count
      if (!action.payload.read) {
        state.unreadCount += 1;
      }
    },

    addPromotionNotification: (state, action: PayloadAction<PromotionNotificationMessage>) => {
      const notification: NotificationItem = {
        id: `promotion-${action.payload.data.id}-${action.payload.timestamp}`,
        type: 'promotion',
        title: '🎉 Nueva Promoción Disponible',
        message: `${action.payload.data.name} - ${action.payload.data.discountPercentage}% de descuento en ${action.payload.data.categoryName}`,
        timestamp: action.payload.timestamp,
        read: false,
        data: action.payload.data,
      };
      
      // Add notification
      state.notifications.unshift(notification);
      
      // Keep only the last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50);
      }
      
      state.unreadCount += 1;
    },

    addPersonalPromotionNotification: (state, action: PayloadAction<PersonalPromotionMessage>) => {
      const newNotification: NotificationItem = {
        id: `personal-${action.payload.data.id}-${action.payload.timestamp}`,
        type: 'personal_promotion',
        title: 'Promoción Personal',
        message: `${action.payload.data.name} - ${action.payload.data.discountPercentage}% en ${action.payload.data.categoryName}`,
        timestamp: action.payload.timestamp,
        read: false,
        data: action.payload.data,
      };
      state.notifications.unshift(newNotification);
      state.unreadCount += 1;
    },

    addOrderStatusNotification: (state, action: PayloadAction<OrderStatusNotificationMessage>) => {
      const newNotification: NotificationItem = {
        id: `order-${action.payload.data.orderId}-${action.payload.timestamp}`,
        type: 'order',
        title: 'Estado de Orden Actualizado',
        message: `Tu orden #${action.payload.data.orderId} ha cambiado a: ${action.payload.data.newStatus}`,
        timestamp: action.payload.timestamp,
        read: false,
        data: action.payload.data,
      };
      state.notifications.unshift(newNotification);
      state.unreadCount += 1;
    },

    markNotificationAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find((n: NotificationItem) => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    markAllNotificationsAsRead: (state) => {
      state.notifications.forEach((notification: NotificationItem) => {
        notification.read = true;
      });
      state.unreadCount = 0;
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      const index = state.notifications.findIndex((n: NotificationItem) => n.id === action.payload);
      if (index !== -1) {
        const notification = state.notifications[index];
        if (!notification.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications.splice(index, 1);
      }
    },

    clearAllNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },

    // Bulk operations
    clearOldNotifications: (state, action: PayloadAction<number>) => {
      const cutoffTime = action.payload;
      const oldNotifications = state.notifications.filter((n: NotificationItem) => n.timestamp < cutoffTime);
      const unreadOldNotifications = oldNotifications.filter((n: NotificationItem) => !n.read).length;
      
      state.notifications = state.notifications.filter((n: NotificationItem) => n.timestamp >= cutoffTime);
      state.unreadCount = Math.max(0, state.unreadCount - unreadOldNotifications);
    },
  },
});

export const {
  setWebSocketConnecting,
  setWebSocketConnected,
  setWebSocketDisconnected,
  setWebSocketError,
  addNotification,
  addPromotionNotification,
  addPersonalPromotionNotification,
  addOrderStatusNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
  clearAllNotifications,
  clearOldNotifications,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
