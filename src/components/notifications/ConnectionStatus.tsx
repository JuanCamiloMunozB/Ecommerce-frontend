import React from 'react';
import { Badge, Spinner } from 'react-bootstrap';
import { useAppSelector } from '../../hooks/store';

interface ConnectionStatusProps {
  variant?: 'icon' | 'text' | 'badge';
  showText?: boolean;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ 
  variant = 'badge', 
  showText = true 
}) => {
  const { webSocket } = useAppSelector(state => state.notifications);

  const getStatusIcon = () => {
    if (webSocket.connecting) {
      return <Spinner size="sm" style={{ color: "#ffc107" }} />;
    }
    if (webSocket.connected) {
      return <i className="bi bi-wifi" style={{ color: "#28a745" }}></i>;
    }
    return <i className="bi bi-wifi-off" style={{ color: "#dc3545" }}></i>;
  };

  const getStatusText = () => {
    if (webSocket.connecting) return 'Conectando...';
    if (webSocket.connected) return 'Conectado';
    return 'Desconectado';
  };

  const getStatusColor = () => {
    if (webSocket.connecting) return 'warning';
    if (webSocket.connected) return 'success';
    return 'danger';
  };

  if (variant === 'icon') {
    return (
      <div 
        className="d-flex align-items-center"
        title={getStatusText()}
        style={{ cursor: 'help' }}
      >
        {getStatusIcon()}
        {showText && (
          <small className="ms-1 text-muted">
            {getStatusText()}
          </small>
        )}
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className="d-flex align-items-center">
        {getStatusIcon()}
        <span className="ms-2">{getStatusText()}</span>
        {webSocket.error && (
          <small className="text-danger ms-2">
            ({webSocket.error})
          </small>
        )}
      </div>
    );
  }

  return (
    <Badge 
      bg={getStatusColor()}
      className="d-flex align-items-center gap-1"
      style={{ fontSize: '0.75rem' }}
    >
      {getStatusIcon()}
      {showText && getStatusText()}
    </Badge>
  );
};

export default ConnectionStatus;
