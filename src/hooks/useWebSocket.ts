import { useEffect, useCallback, useRef } from 'react';
import { useAppDispatch, useAppSelector } from './store';
import webSocketService from '../services/websocketService';
import type { WebSocketOutgoingMessage } from '../types/interfaces';
import { clearOldNotifications } from '../store/slices/notificationsSlice';

export const useWebSocket = () => {
  const dispatch = useAppDispatch();
  const { token, isAuthenticated } = useAppSelector(state => state.user);
  const { webSocket } = useAppSelector(state => state.notifications);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const cleanupIntervalRef = useRef<number | null>(null);

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (webSocketService.isConnected()) return;
    
    console.log('🔄 Starting WebSocket connection...');
    webSocketService.connect(token);
  }, [token]);

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    webSocketService.disconnect();
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  // Send message to WebSocket
  const sendMessage = useCallback((message: WebSocketOutgoingMessage) => {
    webSocketService.sendMessage(message);
  }, []);

  // Request personalized promotions
  const requestPersonalizedPromotions = useCallback(() => {
    webSocketService.requestPersonalizedPromotions();
  }, []);

  // Setup notification cleanup interval
  useEffect(() => {
    // Cleanup old notifications every 5 minutes
    cleanupIntervalRef.current = setInterval(() => {
      const cutoffTime = Date.now() - (24 * 60 * 60 * 1000); // 24 hours ago
      dispatch(clearOldNotifications(cutoffTime));
    }, 5 * 60 * 1000);

    return () => {
      if (cleanupIntervalRef.current) {
        clearInterval(cleanupIntervalRef.current);
      }
    };
  }, [dispatch]);

  // Auto-connect when authenticated or reconnect when token changes
  useEffect(() => {
    if (isAuthenticated && token) {
      // Delay connection slightly to ensure authentication is stable
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 1000);
    } else {
      // Still connect for anonymous users but without token
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 1000);
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [isAuthenticated, token, connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    // Connection state from Redux
    isConnected: webSocket.connected,
    isConnecting: webSocket.connecting,
    connectionError: webSocket.error,
    activeConnections: webSocket.activeConnections,
    
    // Actions
    connect,
    disconnect,
    sendMessage,
    requestPersonalizedPromotions,
    
    // Utility
    connectionState: webSocketService.getConnectionState(),
  };
};

export default useWebSocket;
