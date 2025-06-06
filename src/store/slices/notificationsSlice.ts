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
      state.webSocket.connecting = true;
      state.webSocket.connected = false;
      state.webSocket.error = null;
    },
    
    setWebSocketConnected: (state, action: PayloadAction<{ activeConnections: number }>) => {
      state.webSocket.connected = true;
      state.webSocket.connecting = false;
      state.webSocket.error = null;
      state.webSocket.activeConnections = action.payload.activeConnections;
    },
    
    setWebSocketDisconnected: (state, action: PayloadAction<{ reason: string }>) => {
      state.webSocket.connected = false;
      state.webSocket.connecting = false;
      state.webSocket.error = action.payload.reason;
      state.webSocket.activeConnections = 0;
    },
    
    setWebSocketError: (state, action: PayloadAction<{ error: string }>) => {
      state.webSocket.connected = false;
      state.webSocket.connecting = false;
      state.webSocket.error = action.payload.error;
    },
    
    addNotification: (state, action: PayloadAction<NotificationItem>) => {
      const notification = action.payload;
      state.notifications.unshift(notification);
      if (!notification.read) {
        state.unreadCount++;
      }
      
      // Limit notifications to 50
      if (state.notifications.length > 50) {
        const removed = state.notifications.splice(50);
        removed.forEach(removedNotification => {
          if (!removedNotification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
        });
      }
    },

    addPromotionNotification: (state, action: PayloadAction<PromotionNotificationMessage>) => {
      const message = action.payload;
      const notification: NotificationItem = {
        id: `promotion-${message.data.id}-${Date.now()}`,
        type: 'promotion',
        title: `🎉 ${message.data.name}`,
        message: `${message.data.discount} de descuento en ${message.data.categoryName}. ${message.data.endDate ? `Válido hasta ${new Date(message.data.endDate).toLocaleDateString()}` : ''}`,
        timestamp: message.timestamp,
        read: false,
        data: {
          ...message.data
        }
      };
      
      state.notifications.unshift(notification);
      state.unreadCount++;
      
      // Limit notifications
      if (state.notifications.length > 50) {
        const removed = state.notifications.splice(50);
        removed.forEach(removedNotification => {
          if (!removedNotification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
        });
      }
    },

    addPersonalPromotionNotification: (state, action: PayloadAction<PersonalPromotionMessage>) => {
      const message = action.payload;
      const promotion = message.promotion;
      
      // Validate that promotion data exists and has required fields
      if (!promotion || !promotion.discount) {
        console.error('🔴 Invalid personal promotion data:', message);
        return;
      }
      
      // Extract numeric discount from string format like "23,00%"
      const discountText = promotion.discount.replace('%', '').replace(',', '.');
      const discountNumber = parseFloat(discountText);
      
      const notification: NotificationItem = {
        id: `personal-promotion-${promotion.id}-${Date.now()}`,
        type: 'personal_promotion',
        title: `🎁 ${promotion.name || 'Promoción Especial'}`,
        message: `${promotion.discount} de descuento especial para ti en ${promotion.category}.`,
        timestamp: message.timestamp,
        read: false,
        data: {
          ...promotion,
          categoryName: promotion.category, // Map category to categoryName for consistency
          discountNumber // Store the numeric value for calculations if needed
        }
      };
      
      state.notifications.unshift(notification);
      state.unreadCount++;
      
      // Limit notifications
      if (state.notifications.length > 50) {
        const removed = state.notifications.splice(50);
        removed.forEach(removedNotification => {
          if (!removedNotification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
        });
      }
    },

    addOrderStatusNotification: (state, action: PayloadAction<OrderStatusNotificationMessage>) => {
      const message = action.payload;
      const orderData = message.data;
      
      // Extract status name from the message text
      // Example: "Your order #4 has been updated to: Entregado"
      const statusMatch = orderData.message.match(/updated to: (.+)$/);
      const statusName = statusMatch ? statusMatch[1] : 'Estado actualizado';
      
      const notification: NotificationItem = {
        id: `order-${orderData.orderId}-${Date.now()}`,
        type: 'order',
        title: `📦 Actualización de Orden #${orderData.orderId}`,
        message: `Tu orden ha cambiado al estado: ${statusName}`,
        timestamp: message.timestamp,
        read: false,
        data: {
          orderId: orderData.orderId,
          statusName: statusName,
          userId: orderData.userId,
          originalMessage: orderData.message
        }
      };
      
      state.notifications.unshift(notification);
      state.unreadCount++;
      
      // Limit notifications
      if (state.notifications.length > 50) {
        const removed = state.notifications.splice(50);
        removed.forEach(removedNotification => {
          if (!removedNotification.read) {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
        });
      }
    },

markNotificationAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    markAllNotificationsAsRead: (state) => {
      state.notifications.forEach(notification => {
        notification.read = true;
      });
      state.unreadCount = 0;
    },

    removeNotification: (state, action: PayloadAction<string>) => {
      const index = state.notifications.findIndex(n => n.id === action.payload);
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
      const oldNotifications = state.notifications.filter(n => n.timestamp < cutoffTime);
      const unreadOldCount = oldNotifications.filter(n => !n.read).length;
      
      state.notifications = state.notifications.filter(n => n.timestamp >= cutoffTime);
      state.unreadCount = Math.max(0, state.unreadCount - unreadOldCount);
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