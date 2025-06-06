import React, { useState } from 'react';
import { 
  Badge, 
  Button, 
} from 'react-bootstrap';
import { useNotifications } from '../../hooks/useNotifications';
import { useWebSocket } from '../../hooks/useWebSocket';
import type { NotificationItem } from '../../types/interfaces';

const NotificationCenter: React.FC = () => {
  const { 
    notifications, 
    unreadCount, 
    markAsRead,
    markAllAsRead,
    removeNotificationById,
    clearAll,
  } = useNotifications();
  
  const { isConnected } = useWebSocket();
  const [showDropdown, setShowDropdown] = useState(false);

  const formatTimestamp = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) return 'Hace un momento';
    if (diff < 3600000) return `Hace ${Math.floor(diff / 60000)} min`;
    if (diff < 86400000) return `Hace ${Math.floor(diff / 3600000)} h`;
    return new Date(timestamp).toLocaleDateString();
  };

  const getNotificationIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'promotion':
        return '🎉';
      case 'personal_promotion':
        return '🎁';
      case 'system':
        return '📢';
      case 'order':
        return '📦';
      default:
        return '📩';
    }
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    // Handle navigation based on notification type
    if (notification.type === 'promotion' || notification.type === 'personal_promotion') {
      console.log('Navigate to promotion:', notification.data);
      // Add navigation logic here
    } else if (notification.type === 'order') {
      console.log('Navigate to order:', notification.data);
      // Add navigation logic here
    }
  };

  return (
    <div className="position-relative">
      <Button
        variant="link"
        className="p-0 border-0"
        onClick={() => setShowDropdown(!showDropdown)}
        style={{ color: "#cc444b" }}
      >
        <i className="bi bi-bell-fill fs-5"></i>
        {unreadCount > 0 && (
          <Badge 
            bg="danger" 
            pill 
            className="position-absolute top-0 start-100 translate-middle"
            style={{ fontSize: '0.7rem' }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {showDropdown && (
        <div 
          className="position-absolute end-0 mt-2 bg-white border rounded shadow-lg"
          style={{ 
            width: '350px', 
            maxHeight: '500px',
            zIndex: 1050,
            borderColor: "#ffebec"
          }}
        >
          <div 
            className="p-3 border-bottom d-flex justify-content-between align-items-center"
            style={{ backgroundColor: "#fff0f1" }}
          >
            <h6 className="mb-0" style={{ color: "#cc444b" }}>
              <i className="bi bi-bell me-2"></i>
              Notificaciones
            </h6>
            <div className="d-flex align-items-center gap-2">
              {/* ConnectionStatus component can be added here if needed */}
              {unreadCount > 0 && (
                <Button
                  variant="link"
                  size="sm"
                  className="p-0"
                  onClick={markAllAsRead}
                  style={{ color: "#cc444b", fontSize: '0.8rem' }}
                >
                  Marcar todas como leídas
                </Button>
              )}
            </div>
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-bell-slash text-muted" style={{ fontSize: '2rem' }}></i>
                <p className="text-muted mt-2 mb-0">No hay notificaciones</p>
                {!isConnected && (
                  <small className="text-warning">
                    <i className="bi bi-wifi-off me-1"></i>
                    Conexión WebSocket inactiva
                  </small>
                )}
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-3 border-bottom ${!notification.read ? 'bg-light' : ''}`}
                  style={{ 
                    cursor: 'pointer',
                    borderColor: "#ffebec"
                  }}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center mb-1">
                        <span className="me-2">
                          {getNotificationIcon(notification.type)}
                        </span>
                        <strong className="text-dark">
                          {notification.title}
                        </strong>
                        {!notification.read && (
                          <Badge bg="primary" className="ms-2" style={{ fontSize: '0.6rem' }}>
                            Nuevo
                          </Badge>
                        )}
                      </div>
                      <p className="mb-1 text-muted small">
                        {notification.message}
                      </p>
                      <small className="text-muted">
                        {formatTimestamp(notification.timestamp)}
                      </small>
                    </div>
                    <div className="d-flex align-items-center gap-1">
                      {!notification.read && (
                        <div 
                          className="rounded-circle"
                          style={{
                            width: '8px',
                            height: '8px',
                            backgroundColor: '#cc444b'
                          }}
                        ></div>
                      )}
                      <Button
                        variant="link"
                        size="sm"
                        className="p-0 text-muted"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeNotificationById(notification.id);
                        }}
                      >
                        <i className="bi bi-x" style={{ fontSize: '1.2rem' }}></i>
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div 
              className="p-2 border-top text-center"
              style={{ backgroundColor: "#fff0f1" }}
            >
              <Button
                variant="link"
                size="sm"
                onClick={clearAll}
                style={{ color: "#cc444b" }}
              >
                <i className="bi bi-trash me-1"></i>
                Limpiar todas
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
