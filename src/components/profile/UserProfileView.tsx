import React from 'react';
import { Card, Row, Col, Badge } from 'react-bootstrap';
import { useAppSelector } from '../../hooks/store';

const UserProfileView: React.FC = () => {
  const { profile, roles } = useAppSelector(state => state.user);

  if (!profile) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-person-x fs-1 text-muted"></i>
        <p className="mt-3 text-muted">No se pudo cargar la información del perfil</p>
      </div>
    );
  }

  return (
    <Card className="shadow-sm">
      <Card.Header style={{ backgroundColor: "#f8f9fa", borderBottom: "2px solid #cc444b" }}>
        <h5 className="mb-0">
          <i className="bi bi-person-circle me-2" style={{ color: "#cc444b" }}></i>
          Información del perfil
        </h5>
      </Card.Header>
      <Card.Body>
        <Row>
          <Col md={6}>
            <div className="mb-3">
              <label className="fw-bold text-muted">
                <i className="bi bi-person me-2"></i>
                Nombre de usuario
              </label>
              <p className="mb-0">{profile.username}</p>
            </div>
          </Col>
          
          <Col md={6}>
            <div className="mb-3">
              <label className="fw-bold text-muted">
                <i className="bi bi-envelope me-2"></i>
                Correo electrónico
              </label>
              <p className="mb-0">{profile.email}</p>
            </div>
          </Col>
        </Row>

        <Row>
          <Col md={6}>
            <div className="mb-3">
              <label className="fw-bold text-muted">
                <i className="bi bi-geo-alt me-2"></i>
                Dirección
              </label>
              <p className="mb-0">{profile.address}</p>
            </div>
          </Col>
          
          <Col md={6}>
            <div className="mb-3">
              <label className="fw-bold text-muted">
                <i className="bi bi-shield-check me-2"></i>
                Roles
              </label>
              <div>
                {roles.map((role, index) => (
                  <Badge 
                    key={index}
                    bg={role === 'admin' ? 'danger' : 'primary'}
                    className="me-2"
                  >
                    {role === 'admin' ? 'Administrador' : 'Cliente'}
                  </Badge>
                ))}
              </div>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default UserProfileView;