import type { 
  WebSocketOutgoingMessage, 
  WebSocketIncomingMessage,
  WelcomeMessage,
  PromotionNotificationMessage,
  PersonalPromotionMessage,
  OrderStatusNotificationMessage
} from '../types/interfaces';

// Import Redux store directly
import { store } from '../store/store';
import {
  setWebSocketConnecting,
  setWebSocketConnected,
  setWebSocketDisconnected,
  setWebSocketError,
  addPromotionNotification,
  addPersonalPromotionNotification,
  addOrderStatusNotification,
} from '../store/slices/notificationsSlice';

class WebSocketService {
  private ws: WebSocket | null = null;
  private url = '';
  private token: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000;
  private maxReconnectInterval = 30000;
  private heartbeatInterval: number | null = null;
  private connectionState: 'disconnected' | 'connecting' | 'connected' = 'disconnected';

  connect(token?: string | null): void {
    if (this.connectionState === 'connecting' || this.connectionState === 'connected') {
      console.log('🔄 WebSocket already connecting/connected, current state:', this.connectionState);
      return;
    }

    this.token = token || null;
    this.connectionState = 'connecting';
    console.log('🔄 Setting connection state to connecting...');
    
    // Update Redux state to connecting
    store.dispatch(setWebSocketConnecting());
    
    const baseUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/g1/tulios/backend/ws/notifications';
    this.url = this.token ? `${baseUrl}?token=${encodeURIComponent(this.token)}` : baseUrl;
    
    console.log('🔄 Attempting to connect to:', this.url);

    try {
      this.ws = new WebSocket(this.url);
      this.setupEventHandlers();
    } catch (error) {
      console.error('🔴 Error creating WebSocket:', error);
      this.handleError(error as Error);
    }
  }

  private setupEventHandlers(): void {
    if (!this.ws) return;

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketIncomingMessage = JSON.parse(event.data);
        this.handleIncomingMessage(message);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    this.ws.onclose = (event) => {
      console.log('🔴 WebSocket disconnected - Code:', event.code, 'Reason:', event.reason);
      this.connectionState = 'disconnected';
      this.stopHeartbeat();
      
      // Update Redux state to disconnected
      store.dispatch(setWebSocketDisconnected({ reason: event.reason || 'Connection closed' }));
      
      if (event.code !== 1000) {
        console.log('🔄 Scheduling reconnection...');
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = (error) => {
      console.error('🔴 WebSocket error event:', error);
      this.handleError(new Error('WebSocket connection error'));
    };
  }

  private handleIncomingMessage(message: WebSocketIncomingMessage): void {
    console.log('📨 Received WebSocket message:', message);

    switch (message.type) {
      case 'welcome': {
        const welcomeMsg = message as WelcomeMessage;
        console.log('🟢 Welcome message received:', welcomeMsg.message);
        console.log('🔑 Session ID:', welcomeMsg.sessionId);
        console.log('🕐 Timestamp:', welcomeMsg.timestamp);
        
        // Set internal connection state
        this.connectionState = 'connected';
        this.reconnectAttempts = 0;
        this.reconnectInterval = 1000;
        
        console.log('🟢 Connection state updated to connected via welcome message');
        console.log('🟢 Updating Redux state to connected immediately');
        
        // Update Redux state directly to connected when welcome message is received
        store.dispatch(setWebSocketConnected({ activeConnections: 1 }));
        break;
      }
      
      case 'promotion_notification': {
        console.log('🎉 Promotion notification received:', message);
        const promotionMsg = message as PromotionNotificationMessage;
        // Validate promotion data structure
        if (promotionMsg.data && promotionMsg.data.discount && promotionMsg.data.name) {
          store.dispatch(addPromotionNotification(promotionMsg));
        } else {
          console.error('🔴 Invalid promotion notification structure:', message);
        }
        break;
      }
      
      case 'personal_promotion': {
        console.log('🎁 Personal promotion received:', message);
        // Validate message structure before dispatching
        const personalPromotionMsg = message as PersonalPromotionMessage;
        if (personalPromotionMsg.promotion && 
            personalPromotionMsg.promotion.id && 
            personalPromotionMsg.promotion.discount &&
            personalPromotionMsg.promotion.name &&
            personalPromotionMsg.promotion.category) {
          store.dispatch(addPersonalPromotionNotification(personalPromotionMsg));
        } else {
          console.error('🔴 Invalid personal promotion message structure:', message);
          console.error('Expected: { promotion: { id, name, discount, category } }');
          console.error('Received:', personalPromotionMsg);
        }
        break;
      }

      case 'personalized_promotions_requested': {
        console.log('📢 Personalized promotions requested');
        break;
      }
      
      case 'order_status_notification': {
        console.log('📦 Order status notification received:', message);
        const orderMsg = message as OrderStatusNotificationMessage;
        // Validate order notification structure
        if (orderMsg.data && orderMsg.data.orderId && orderMsg.data.message) {
          store.dispatch(addOrderStatusNotification(orderMsg));
        } else {
          console.error('🔴 Invalid order status notification structure:', message);
        }
        break;
      }
      
      default: {
        console.log('❓ Unknown message type:', message.type);
      }
    }
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Scheduling reconnect attempt ${this.reconnectAttempts} in ${this.reconnectInterval}ms`);

    // Update Redux state to connecting for reconnection attempt
    store.dispatch(setWebSocketConnecting());

    setTimeout(() => {
      this.connect(this.token);
    }, this.reconnectInterval);

    this.reconnectInterval = Math.min(this.reconnectInterval * 2, this.maxReconnectInterval);
  }

  private handleError(error: Error): void {
    console.error('WebSocket service error:', error);
    this.connectionState = 'disconnected';
    
    // Update Redux state to error
    store.dispatch(setWebSocketError({ error: error.message }));
  }

  sendMessage(message: WebSocketOutgoingMessage): void {
    if (!this.isConnected()) {
      console.warn('Cannot send message: WebSocket not connected');
      return;
    }

    try {
      this.ws!.send(JSON.stringify(message));
    } catch (error) {
      console.error('Error sending WebSocket message:', error);
      this.handleError(error as Error);
    }
  }

  requestPersonalizedPromotions(): void {
    this.sendMessage({
      type: 'request_personalized_promotions',
      timestamp: Date.now()
    });
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN && this.connectionState === 'connected';
  }

  getConnectionState(): string {
    return this.connectionState;
  }

  disconnect(): void {
    this.stopHeartbeat();
    
    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect');
      this.ws = null;
    }
    
    this.connectionState = 'disconnected';
    this.reconnectAttempts = 0;
  }

  destroy(): void {
    this.disconnect();
  }
}

export const webSocketService = new WebSocketService();
export default webSocketService;
