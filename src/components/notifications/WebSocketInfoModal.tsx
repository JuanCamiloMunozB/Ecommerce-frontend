import React from 'react';
import { Modal, Badge, Row, Col, ListGroup } from 'react-bootstrap';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useNotifications } from '../../hooks/useNotifications';

interface WebSocketInfoModalProps {
  show: boolean;
  onHide: () => void;
}

const WebSocketInfoModal: React.FC<WebSocketInfoModalProps> = ({ show, onHide }) => {
  const { 
    isConnected, 
    isConnecting, 
    connectionError, 
    activeConnections,
    connectionState 
  } = useWebSocket();
  
  const { notifications, unreadCount } = useNotifications();

  const getConnectionStatusColor = () => {
    if (isConnecting) return 'warning';
    if (isConnected) return 'success';
    return 'danger';
  };

  const getConnectionStatusText = () => {
    if (isConnecting) return 'Conectando...';
    if (isConnected) return 'Conectado';
    return 'Desconectado';
  };

  const stats = {
    total: notifications.length,
    unread: unreadCount,
    promotions: notifications.filter(n => n.type === 'promotion').length,
    personalPromotions: notifications.filter(n => n.type === 'personal_promotion').length,
    orders: notifications.filter(n => n.type === 'order').length,
    system: notifications.filter(n => n.type === 'system').length,
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-info-circle me-2"></i>
          Información del Sistema WebSocket
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Row>
          {/* Connection Status */}
          <Col md={6}>
            <h6 className="mb-3">Estado de Conexión</h6>
            <ListGroup variant="flush">
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Estado
                <Badge bg={getConnectionStatusColor()}>
                  {getConnectionStatusText()}
                </Badge>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                URL del Servidor
                <code className="small">
                  {import.meta.env.VITE_WS_URL || 'ws://localhost:8080/g1/tulios/backend/ws/notifications'}
                </code>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Usuarios Activos
                <Badge bg="info">
                  {activeConnections}
                </Badge>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Estado Técnico
                <code className="small">{connectionState}</code>
              </ListGroup.Item>
              {connectionError && (
                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                  Error
                  <span className="text-danger small">{connectionError}</span>
                </ListGroup.Item>
              )}
            </ListGroup>
          </Col>

          {/* Notifications Statistics */}
          <Col md={6}>
            <h6 className="mb-3">Estadísticas de Notificaciones</h6>
            <ListGroup variant="flush">
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Total de Notificaciones
                <Badge bg="primary">{stats.total}</Badge>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                No Leídas
                <Badge bg="danger">{stats.unread}</Badge>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Promociones Generales
                <Badge bg="success">{stats.promotions}</Badge>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Promociones Personalizadas
                <Badge bg="info">{stats.personalPromotions}</Badge>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Actualizaciones de Pedidos
                <Badge bg="primary">{stats.orders}</Badge>
              </ListGroup.Item>
              <ListGroup.Item className="d-flex justify-content-between align-items-center">
                Notificaciones del Sistema
                <Badge bg="warning">{stats.system}</Badge>
              </ListGroup.Item>
            </ListGroup>
          </Col>
        </Row>

        {/* Features Section */}
        <Row className="mt-4">
          <Col>
            <h6 className="mb-3">Características del Sistema</h6>
            <Row>
              <Col md={6}>
                <ul className="list-unstyled small">
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Conexión automática al iniciar
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Reconexión automática con backoff
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Heartbeat para mantener conexión
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Autenticación JWT opcional
                  </li>
                </ul>
              </Col>
              <Col md={6}>
                <ul className="list-unstyled small">
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Notificaciones toast automáticas
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Persistencia local de notificaciones
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Cleanup automático de notificaciones antiguas
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-check text-success me-2"></i>
                    Solicitud de promociones personalizadas
                  </li>
                </ul>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Connection Info */}
        <Row className="mt-4">
          <Col>
            <div className="bg-light p-3 rounded">
              <h6 className="mb-2">
                <i className="fas fa-terminal me-2"></i>
                Información Técnica
              </h6>
              <div className="small">
                <strong>Protocolo:</strong> WebSocket (WS/WSS)<br />
                <strong>Reconexión:</strong> Exponential backoff (1s → 30s max)<br />
                <strong>Heartbeat:</strong> Cada 30 segundos<br />
                <strong>Límite de notificaciones:</strong> 50 en memoria<br />
                <strong>Cleanup automático:</strong> Cada 5 minutos<br />
                <strong>Persistencia:</strong> LocalStorage via Redux Persist
              </div>
            </div>
          </Col>
        </Row>
      </Modal.Body>
    </Modal>
  );
};

export default WebSocketInfoModal;
