import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Badge, Spinner, Alert } from 'react-bootstrap';
import { useAppSelector } from '../../hooks/store';
import { getUserPreferences } from '../../services/promotionService';
import type { UserPreference } from '../../types/interfaces';

const UserProfileView: React.FC = () => {
  const { profile, roles } = useAppSelector(state => state.user);
  const [userPreferences, setUserPreferences] = useState<UserPreference | null>(null);
  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserPreferences = async () => {
      if (!profile?.id) return;
      
      try {
        setPreferencesLoading(true);
        const preferences = await getUserPreferences();
        setUserPreferences(preferences);
        setPreferencesError(null);      } catch (error: unknown) {
        console.error('Error fetching user preferences:', error);
        const errorMessage = error && typeof error === 'object' && 'message' in error
          ? (error as { message: string }).message
          : 'No se pudieron cargar las preferencias';
        setPreferencesError(errorMessage);
      } finally {
        setPreferencesLoading(false);
      }
    };

    fetchUserPreferences();
  }, [profile?.id]);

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
                {roles.map((role: string, index: number) => (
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

        {/* Sección de preferencias de notificaciones */}
        <Row>
          <Col md={12}>
            <div className="mb-3">
              <label className="fw-bold text-muted">
                <i className="bi bi-bell me-2"></i>
                Preferencias de notificaciones
              </label>
              
              {preferencesLoading ? (
                <div className="d-flex align-items-center mt-2">
                  <Spinner size="sm" style={{ color: "#cc444b" }} className="me-2" />
                  <span className="text-muted">Cargando preferencias...</span>
                </div>
              ) : preferencesError ? (
                <Alert variant="warning" className="mt-2 mb-0 py-2">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {preferencesError}
                </Alert>
              ) : userPreferences && userPreferences.categoryNames.length > 0 ? (
                <div className="mt-2">
                  <p className="text-muted small mb-2">
                    Categorías de productos para recibir notificaciones promocionales:
                  </p>
                  <div>
                    {userPreferences.categoryNames.map((categoryName: string, index: number) => (
                      <Badge 
                        key={index}
                        bg="info"
                        className="me-2 mb-1"
                        style={{ fontSize: '0.85em' }}
                      >
                        <i className="bi bi-tag me-1"></i>
                        {categoryName}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  <p className="text-muted fst-italic mb-0">
                    <i className="bi bi-info-circle me-2"></i>
                    No tienes preferencias de categorías configuradas. Presiona en "Editar perfil" para configurarlas.
                  </p>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default UserProfileView;