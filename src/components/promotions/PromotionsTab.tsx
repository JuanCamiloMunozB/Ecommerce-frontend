import React, { useState } from 'react';
import { Card, Button, Badge, Row, Col, Spinner } from 'react-bootstrap';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useNotifications } from '../../hooks/useNotifications';
import ConnectionStatus from '../notifications/ConnectionStatus';

const PromotionsTab: React.FC = () => {
  const { 
    isConnected, 
    requestPersonalizedPromotions,
    activeConnections 
  } = useWebSocket();
  
  const { 
    getNotificationsByType, 
    getRecentNotifications,
    markAsRead 
  } = useNotifications();

  const [requestingPromotions, setRequestingPromotions] = useState(false);

  // Get promotion notifications
  const promotionNotifications = getNotificationsByType('promotion');
  const personalPromotions = getNotificationsByType('personal_promotion');
  const recentNotifications = getRecentNotifications(5);

  const handleRequestPromotions = async () => {
    if (!isConnected) {
      alert('No hay conexión al servidor. Por favor, verifica que el backend esté corriendo.');
      return;
    }
    
    setRequestingPromotions(true);
    requestPersonalizedPromotions();
    
    // Reset loading state after a delay
    setTimeout(() => {
      setRequestingPromotions(false);
    }, 2000);
  };

  const handleNotificationClick = (notificationId: string) => {
    markAsRead(notificationId);
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
          🎁 Centro de Promociones
        </h4>
        <ConnectionStatus/>
      </div>

      {/* Action Section */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={8}>
              <h5 className="mb-2">
                <i className="fas fa-magic me-2" style={{ color: "#cc444b" }}></i>
                Solicitar Promociones Personalizadas
              </h5>
              <p className="text-muted mb-0">
                Recibe ofertas especiales basadas en tus preferencias y historial de compras.
                {isConnected && activeConnections > 1 && (
                  <small className="d-block mt-1">
                    <i className="fas fa-users me-1"></i>
                    {activeConnections} usuarios conectados recibiendo promociones
                  </small>
                )}
              </p>
            </Col>
            <Col md={4} className="text-end">
              <div className="d-flex gap-2 justify-content-end">
                <Button
                  variant="primary"
                  onClick={handleRequestPromotions}
                  disabled={!isConnected || requestingPromotions}
                  style={{ backgroundColor: "#cc444b", borderColor: "#cc444b" }}
                >
                  {requestingPromotions ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Solicitando...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-gift me-2"></i>
                      Solicitar Promociones
                    </>
                  )}
                </Button>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Row>
        {/* Personal Promotions */}
        <Col lg={6}>
          <Card className="h-100">
            <Card.Header className="bg-info text-white">
              <h6 className="mb-0">
                <i className="fas fa-user-gift me-2"></i>
                Promociones Personalizadas
                {personalPromotions.length > 0 && (
                  <Badge bg="light" text="dark" className="ms-2">
                    {personalPromotions.length}
                  </Badge>
                )}
              </h6>
            </Card.Header>
            <Card.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {personalPromotions.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-gift text-muted mb-3" style={{ fontSize: '3rem' }}></i>
                  <p className="text-muted">
                    No tienes promociones personalizadas aún.
                    <br />
                    ¡Solicita algunas para obtener ofertas especiales!
                  </p>
                </div>
              ) : (
                personalPromotions.map((notification) => (
                  <div 
                    key={notification.id}
                    className={`border-bottom pb-3 mb-3 ${!notification.read ? 'bg-light p-2 rounded' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleNotificationClick(notification.id)}
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="mb-1">
                          {notification.title}
                          {!notification.read && (
                            <Badge bg="primary" className="ms-2" style={{ fontSize: '0.6rem' }}>
                              Nuevo
                            </Badge>
                          )}
                        </h6>
                        <p className="mb-1 text-muted small">
                          {notification.message}
                        </p>
                        <small className="text-muted">
                          {formatTimestamp(notification.timestamp)}
                        </small>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* General Promotions */}
        <Col lg={6}>
          <Card className="h-100">
            <Card.Header className="bg-success text-white">
              <h6 className="mb-0">
                <i className="fas fa-bullhorn me-2"></i>
                Promociones Generales
                {promotionNotifications.length > 0 && (
                  <Badge bg="light" text="dark" className="ms-2">
                    {promotionNotifications.length}
                  </Badge>
                )}
              </h6>
            </Card.Header>
            <Card.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {promotionNotifications.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-bullhorn text-muted mb-3" style={{ fontSize: '3rem' }}></i>
                  <p className="text-muted">
                    No hay promociones generales disponibles.
                    <br />
                    ¡Mantente conectado para recibir las últimas ofertas!
                  </p>
                </div>
              ) : (
                promotionNotifications.map((notification) => (
                  <div 
                    key={notification.id}
                    className={`border-bottom pb-3 mb-3 ${!notification.read ? 'bg-light p-2 rounded' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleNotificationClick(notification.id)}
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="mb-1">
                          {notification.title}
                          {!notification.read && (
                            <Badge bg="primary" className="ms-2" style={{ fontSize: '0.6rem' }}>
                              Nuevo
                            </Badge>
                          )}
                        </h6>
                        <p className="mb-1 text-muted small">
                          {notification.message}
                        </p>
                        <small className="text-muted">
                          {formatTimestamp(notification.timestamp)}
                        </small>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Activity */}
      {recentNotifications.length > 0 && (
        <Card className="mt-4">
          <Card.Header>
            <h6 className="mb-0">
              <i className="fas fa-clock me-2"></i>
              Actividad Reciente
            </h6>
          </Card.Header>
          <Card.Body>
            <div className="d-flex flex-wrap gap-2">
              {recentNotifications.slice(0, 3).map((notification) => (
                <Badge 
                  key={notification.id}
                  bg={notification.read ? 'secondary' : 'primary'}
                  className="p-2"
                >
                  <i className={`fas fa-${notification.type === 'promotion' ? 'bullhorn' : 'gift'} me-1`}></i>
                  {notification.title}
                </Badge>
              ))}
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default PromotionsTab;
