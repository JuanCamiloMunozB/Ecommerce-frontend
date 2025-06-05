import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, Spinner, Card, Row, Col } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { updateUserProfile, type UpdateUserProfileRequest } from '../../services/userProfileService';
import { setToken, setUserProfile } from '../../store/slices/userSlice';
import { 
  getUserPreferences, 
  saveUserPreferences, 
  type UserPreference 
} from '../../services/promotionService';
import { getCategories } from '../../services/productService';
import { type Category } from '../../types/interfaces';

const UserProfileEdit: React.FC = () => {
  const dispatch = useAppDispatch();
  const { profile } = useAppSelector(state => state.user);
  
  const [formData, setFormData] = useState<UpdateUserProfileRequest>({
    username: '',
    email: '',
    password: null,
    address: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Estados para preferencias
  const [categories, setCategories] = useState<Category[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreference | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);

  // Cargar datos del perfil actual
  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || '',
        email: profile.email || '',
        password: null,
        address: profile.address || ''
      });
    }
  }, [profile]);

  // Cargar categorías y preferencias del usuario
  useEffect(() => {
    const loadCategoriesAndPreferences = async () => {
      if (!profile?.id) return;

      try {
        setPreferencesLoading(true);
        
        // Cargar categorías
        const categoriesData = await getCategories();
        setCategories(categoriesData);

        // Cargar preferencias del usuario
        try {
          const preferences = await getUserPreferences();
          setUserPreferences(preferences);
          setSelectedCategories(preferences.categoryIds);
          setPreferencesError(null);
        } catch (prefError) {
          console.error('Error loading preferences:', prefError);
          setPreferencesError('No se pudieron cargar las preferencias actuales');
          setSelectedCategories([]);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
        setPreferencesError('No se pudieron cargar las categorías');
      } finally {
        setPreferencesLoading(false);
      }
    };

    loadCategoriesAndPreferences();
  }, [profile?.id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (message) setMessage(null);
  };

  const handleCategoryChange = (categoryId: number) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
    if (message) setMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile?.id) {
      setMessage({ type: 'error', text: 'No se pudo obtener la información del usuario' });
      return;
    }

    // Validaciones básicas
    if (!formData.username.trim() || !formData.email.trim() || !formData.address.trim()) {
      setMessage({ type: 'error', text: 'Por favor completa todos los campos obligatorios' });
      return;
    }

    if (formData.password && formData.password.length < 4) {
      setMessage({ type: 'error', text: 'La contraseña debe tener al menos 4 caracteres' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setMessage({ type: 'error', text: 'Por favor ingresa un email válido' });
      return;
    }

    setLoading(true);
    try {
      // Actualizar perfil
      const response = await updateUserProfile(profile.id, formData);
      dispatch(setToken(response.jwt));
      dispatch(setUserProfile({
        id: response.id,
        username: response.username,
        email: response.email,
        address: response.address,
        shoppingCartId: response.shoppingCartId,
        notificationsIds: response.notificationsIds,
        ordersIds: response.ordersIds,
        rolesIds: response.rolesIds
      }));

      // Actualizar preferencias de categorías
      try {
        await saveUserPreferences(selectedCategories);
        console.log('Preferencias actualizadas:', selectedCategories);
      } catch (prefError) {
        console.error('Error updating preferences:', prefError);
        // No fallar completamente si las preferencias fallan
      }      setMessage({ type: 'success', text: 'Perfil y preferencias actualizados exitosamente' });
      setFormData(prev => ({ ...prev, password: '' }));    } catch (error: unknown) {
      console.error('Error updating profile:', error);
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Error al actualizar el perfil';
      setMessage({ 
        type: 'error', 
        text: errorMessage || 'Error al actualizar el perfil'
      });
    } finally {
      setLoading(false);
    }
  };

  if (!profile) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <Spinner animation="border" style={{ color: "#cc444b" }} />
        <span className="ms-2">Cargando perfil...</span>
      </div>
    );
  }

  return (
    <Card className="shadow-sm">
      <Card.Header style={{ backgroundColor: "#cc444b", color: "white" }}>
        <h5 className="mb-0">
          <i className="bi bi-person-gear me-2"></i>
          Editar mi perfil
        </h5>
      </Card.Header>
      <Card.Body>
        {message && (
          <Alert 
            variant={message.type === 'success' ? 'success' : 'danger'}
            className="mb-4"
            dismissible
            onClose={() => setMessage(null)}
          >
            <i className={`bi ${message.type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
            {message.text}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          {/* Información básica */}
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-person me-2"></i>
                  Nombre de usuario *
                </Form.Label>
                <Form.Control
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Ingresa tu nombre de usuario"
                  required
                  style={{ borderColor: "#cc444b" }}
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-envelope me-2"></i>
                  Correo electrónico *
                </Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Ingresa tu correo electrónico"
                  required
                  style={{ borderColor: "#cc444b" }}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-lock me-2"></i>
                  Nueva contraseña
                </Form.Label>
                <div className="input-group">
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password || ''}
                    onChange={handleInputChange}
                    placeholder="Deja vacío para mantener la actual"
                    style={{ borderColor: "#cc444b" }}
                  />
                  <Button
                    variant="outline-secondary"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </Button>
                </div>
                <Form.Text className="text-muted">
                  Mínimo 4 caracteres. Deja vacío si no quieres cambiarla.
                </Form.Text>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-geo-alt me-2"></i>
                  Dirección *
                </Form.Label>
                <Form.Control
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Ingresa tu dirección"
                  required
                  style={{ borderColor: "#cc444b" }}
                />
              </Form.Group>
            </Col>
          </Row>

          {/* Sección de preferencias de notificaciones */}
          <hr className="my-4" />
          <Row>
            <Col md={12}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">
                  <i className="bi bi-bell me-2" style={{ color: "#cc444b" }}></i>
                  Preferencias de notificaciones promocionales
                </Form.Label>
                <Form.Text className="d-block text-muted mb-3">
                  Selecciona las categorías de productos de las cuales deseas recibir notificaciones de promociones y descuentos.
                </Form.Text>

                {preferencesLoading ? (
                  <div className="d-flex align-items-center py-3">
                    <Spinner size="sm" style={{ color: "#cc444b" }} className="me-2" />
                    <span className="text-muted">Cargando categorías...</span>
                  </div>
                ) : preferencesError ? (
                  <Alert variant="warning" className="py-2">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {preferencesError}
                  </Alert>
                ) : (
                  <div className="border rounded p-3" style={{ backgroundColor: "#f8f9fa" }}>
                    <Row>
                      {categories.map((category) => (
                        <Col md={4} key={category.id} className="mb-2">
                          <Form.Check
                            type="checkbox"
                            id={`category-${category.id}`}
                            label={category.name}
                            checked={selectedCategories.includes(category.id)}
                            onChange={() => handleCategoryChange(category.id)}
                            style={{ 
                              accentColor: "#cc444b"
                            }}
                          />
                        </Col>
                      ))}
                    </Row>
                    
                    {selectedCategories.length > 0 && (
                      <div className="mt-3 pt-2" style={{ borderTop: "1px solid #dee2e6" }}>
                        <small className="text-muted">
                          <i className="bi bi-info-circle me-1"></i>
                          Categorías seleccionadas: {selectedCategories.length}
                        </small>
                      </div>
                    )}
                  </div>
                )}
              </Form.Group>
            </Col>
          </Row>

          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button
              variant="outline-secondary"
              type="button"
              onClick={() => {
                if (profile) {
                  setFormData({
                    username: profile.username || '',
                    email: profile.email || '',
                    password: '',
                    address: profile.address || ''
                  });
                  setSelectedCategories(userPreferences?.categoryIds || []);
                  setMessage(null);
                }
              }}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Restablecer
            </Button>
            
            <Button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: "#cc444b", borderColor: "#cc444b" }}
            >
              {loading ? (
                <>
                  <Spinner as="span" animation="border" size="sm" className="me-2" />
                  Actualizando...
                </>
              ) : (
                <>
                  <i className="bi bi-check-lg me-2"></i>
                  Guardar cambios
                </>
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default UserProfileEdit;