import { Card, Badge, Row, Col } from 'react-bootstrap';
import { useNotifications } from '../../hooks/useNotifications';
import ConnectionStatus from '../notifications/ConnectionStatus';

const PromotionsTab: React.FC = () => {

  const { 
    getNotificationsByType, 
    getRecentNotifications,
    markAsRead 
  } = useNotifications();

  // Get promotion notifications
  const promotionNotifications = getNotificationsByType('promotion');
  const personalPromotions = getNotificationsByType('personal_promotion');
  const recentNotifications = getRecentNotifications(5);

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
