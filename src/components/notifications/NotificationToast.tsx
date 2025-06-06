import React, { useState, useEffect } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import type { NotificationItem } from '../../types/interfaces';

interface NotificationToastProps {
  notification: NotificationItem | null;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  autoHide?: boolean;
  delay?: number;
}

const NotificationToast: React.FC<NotificationToastProps> = ({
  notification,
  onClose,
  onMarkAsRead,
  autoHide = true,
  delay = 5000
}) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (notification) {
      setShow(true);
    }
  }, [notification]);

  const handleClose = () => {
    setShow(false);
    if (notification) {
      onMarkAsRead(notification.id);
    }
    onClose();
  };

  const handleClick = () => {
    if (notification) {
      onMarkAsRead(notification.id);
      // Here you could add navigation logic based on notification type
      if (notification.type === 'promotion' || notification.type === 'personal_promotion') {
        // Navigate to promotions page or show promotion details
        console.log('Navigate to promotion:', notification.data);
      } else if (notification.type === 'order') {
        // Navigate to orders page or show order details
        console.log('Navigate to order:', notification.data);
      }
    }
    handleClose();
  };

  if (!notification) return null;

  const getToastVariant = (type: NotificationItem['type']) => {
    switch (type) {
      case 'promotion':
        return 'success';
      case 'personal_promotion':
        return 'info';
      case 'system':
        return 'warning';
      case 'order':
        return 'primary';
      default:
        return 'primary';
    }
  };

  const getToastIcon = (type: NotificationItem['type']) => {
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

  return (
    <ToastContainer 
      position="top-end" 
      className="p-3"
      style={{ zIndex: 9999 }}
    >
      <Toast
        show={show}
        onClose={handleClose}
        autohide={autoHide}
        delay={delay}
        bg={getToastVariant(notification.type)}
        className="text-white"
      >
        <Toast.Header>
          <span className="me-2">{getToastIcon(notification.type)}</span>
          <strong className="me-auto">{notification.title}</strong>
          <small className="text-muted">
            {new Date(notification.timestamp).toLocaleTimeString()}
          </small>
        </Toast.Header>
        <Toast.Body 
          onClick={handleClick}
          style={{ cursor: 'pointer' }}
          className="d-flex justify-content-between align-items-center"
        >
          <div>
            {notification.message}
          </div>
          {(notification.type === 'promotion' || notification.type === 'personal_promotion' || notification.type === 'order') && (
            <small className="text-light opacity-75">
              Clic para ver detalles
            </small>
          )}
        </Toast.Body>
      </Toast>
    </ToastContainer>
  );
};

export default NotificationToast;
