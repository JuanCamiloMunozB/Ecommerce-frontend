import React, { useState } from 'react';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';
import { createPromotion } from '../../services/promotionService';
import type { Category } from '../../types/interfaces';

interface AddPromotionModalProps {
  show: boolean;
  onHide: () => void;
  categories: Category[];
  selectedCategoryId?: number;
  onPromotionCreated: () => void;
}

const AddPromotionModal: React.FC<AddPromotionModalProps> = ({
  show,
  onHide,
  categories,
  selectedCategoryId,
  onPromotionCreated
}) => {
  const [formData, setFormData] = useState({
    name: '',
    discountPercentage: '',
    startDate: '',
    endDate: '',
    categoryId: selectedCategoryId || '',
    isActive: true
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value, type } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      }));
    };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError('El nombre de la promoción es requerido');
      return false;
    }

    const discountPercentage = parseFloat(formData.discountPercentage);
    if (!discountPercentage || discountPercentage <= 0 || discountPercentage > 100) {
      setError('El porcentaje de descuento debe estar entre 1 y 100');
      return false;
    }

    if (!formData.startDate) {
      setError('La fecha de inicio es requerida');
      return false;
    }

    if (!formData.endDate) {
      setError('La fecha de finalización es requerida');
      return false;
    }

    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      setError('La fecha de finalización debe ser posterior a la fecha de inicio');
      return false;
    }

    if (!formData.categoryId) {
      setError('Debe seleccionar una categoría');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Convertir fechas al formato esperado por el backend
      const startDateTime = new Date(formData.startDate + 'T00:00:00').toISOString();
      const endDateTime = new Date(formData.endDate + 'T23:59:59').toISOString();

      const promotionData = {
        name: formData.name.trim(),
        discountPercentage: parseFloat(formData.discountPercentage),
        startDate: startDateTime,
        endDate: endDateTime,
        categoryId: parseInt(formData.categoryId.toString()),
        isActive: formData.isActive,
        categoryName: categories.find(cat => cat.id === parseInt(formData.categoryId.toString()))?.name || ''
      };

      await createPromotion(promotionData);
      setSuccess('Promoción creada exitosamente');
      
      // Limpiar formulario
      setFormData({
        name: '',
        discountPercentage: '',
        startDate: '',
        endDate: '',
        categoryId: selectedCategoryId || '',
        isActive: true
      });

      // Notificar que se creó la promoción
      onPromotionCreated();

      // Cerrar modal después de un breve delay
      setTimeout(() => {
        onHide();
        setSuccess(null);
      }, 1500);    } catch (error: unknown) {
      console.error('Error creating promotion:', error);
      const errorMessage = error instanceof Error && 'response' in error && 
                          typeof error.response === 'object' && error.response !== null &&
                          'data' in error.response && typeof error.response.data === 'object' && 
                          error.response.data !== null
                          ? (error.response.data as any).message || (error.response.data as any).error
                          : 'Error al crear la promoción';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      discountPercentage: '',
      startDate: '',
      endDate: '',
      categoryId: selectedCategoryId || '',
      isActive: true
    });
    setError(null);
    setSuccess(null);
    onHide();
  };

  // Obtener fecha mínima (hoy)
  const today = new Date().toLocaleDateString('en-CA');

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title style={{ color: "#cc444b", fontWeight: "bold" }}>
          <i className="bi bi-tag-fill me-2"></i>
          Crear Nueva Promoción
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {error && (
          <Alert variant="danger" className="mb-3">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" className="mb-3">
            <i className="bi bi-check-circle me-2"></i>
            {success}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-12 mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">
                  <i className="bi bi-card-text me-1"></i>
                  Nombre de la Promoción *
                </Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ej: Descuento de Verano en Electrónicos"
                  required
                />
              </Form.Group>
            </div>

            <div className="col-md-6 mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">
                  <i className="bi bi-percent me-1"></i>
                  Porcentaje de Descuento *
                </Form.Label>
                <Form.Control
                  type="number"
                  name="discountPercentage"
                  value={formData.discountPercentage}
                  onChange={handleInputChange}
                  placeholder="Ej: 25"
                  min="1"
                  max="100"
                  step="0.01"
                  required
                />
                <Form.Text className="text-muted">
                  Ingrese un número entre 1 y 100
                </Form.Text>
              </Form.Group>
            </div>

            <div className="col-md-6 mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">
                  <i className="bi bi-list me-1"></i>
                  Categoría *
                </Form.Label>
                <Form.Select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Seleccionar categoría</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>

            <div className="col-md-6 mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">
                  <i className="bi bi-calendar-event me-1"></i>
                  Fecha de Inicio *
                </Form.Label>
                <Form.Control
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  min={today}
                  required
                />
                <Form.Text className="text-muted">
                  La promoción iniciará a las 00:00:00 de esta fecha
                </Form.Text>
              </Form.Group>
            </div>

            <div className="col-md-6 mb-3">
              <Form.Group>
                <Form.Label className="fw-bold">
                  <i className="bi bi-calendar-x me-1"></i>
                  Fecha de Finalización *
                </Form.Label>
                <Form.Control
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  min={formData.startDate || today}
                  required
                />
                <Form.Text className="text-muted">
                  La promoción finalizará a las 23:59:59 de esta fecha
                </Form.Text>
              </Form.Group>
            </div>

            <div className="col-md-12 mb-3">
              <Form.Group>
                <Form.Check
                  type="checkbox"
                  name="isActive"
                  label="Activar promoción inmediatamente"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                />
                <Form.Text className="text-muted">
                  Si está marcado, la promoción estará activa según las fechas establecidas
                </Form.Text>
              </Form.Group>
            </div>
          </div>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button 
          variant="secondary" 
          onClick={handleClose}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={loading}
          style={{
            backgroundColor: "#cc444b",
            borderColor: "#cc444b"
          }}
        >
          {loading ? (
            <>
              <Spinner size="sm" className="me-2" />
              Creando...
            </>
          ) : (
            <>
              <i className="bi bi-plus-circle me-2"></i>
              Crear Promoción
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default AddPromotionModal;