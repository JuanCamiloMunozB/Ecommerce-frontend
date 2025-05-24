import React, { useState, useEffect } from 'react';
import { Modal, Button, Alert } from 'react-bootstrap';
import { updateProduct } from '../../services/productService';

interface EditProductModalProps {
  showEditModal: boolean;
  setShowEditModal: (show: boolean) => void;
  product: any;
  categories?: any[];
  availabilities?: any[];
  refreshProducts?: () => void;
}

const EditProductModal: React.FC<EditProductModalProps> = ({
  showEditModal,
  setShowEditModal,
  product,
  categories = [],
  availabilities = [],
  refreshProducts
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    imageUrl: '',
    categoryId: '',
    availabilityId: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Cargar datos del producto cuando el modal se abre
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: String(product.price) || '',
        stock: String(product.stock) || '',
        imageUrl: product.imageUrl || '',
        categoryId: String(product.categoryId) || '',
        availabilityId: String(product.availabilityId) || ''
      });
    }
  }, [product]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validaciones básicas
    if (!formData.name.trim() || !formData.price) {
      setError('Por favor complete los campos requeridos');
      return;
    }

    setIsLoading(true);
    try {
      // Convertir valores a los tipos correctos
      const updatedProduct = {
        ...formData,
        price: parseFloat(formData.price),
        stock: formData.stock ? parseInt(formData.stock) : 0,
        categoryId: parseInt(formData.categoryId),
        availabilityId: parseInt(formData.availabilityId)
      };

      await updateProduct(product.id, updatedProduct);
      setSuccess('Producto actualizado correctamente');
      
      // Refrescar la lista de productos
      if (refreshProducts) {
        refreshProducts();
      }
      
      // Cerrar el modal después de una actualización exitosa
      setTimeout(() => {
        setShowEditModal(false);
      }, 1500);
    } catch (err) {
      setError('Error al actualizar el producto');
      console.error('Error updating product:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal 
      show={showEditModal} 
      onHide={() => setShowEditModal(false)}
      centered
      backdrop="static"
      size="lg"
    >
      <Modal.Header style={{ background: '#fff', borderBottom: '1px solid #ffebec' }}>
        <Modal.Title style={{ color: '#cc444b', fontWeight: 600 }}>
          <i className="bi bi-pencil-square me-2"></i>
          Editar producto
        </Modal.Title>
        <button
          type="button"
          className="btn-close"
          onClick={() => setShowEditModal(false)}
          aria-label="Close"
        ></button>
      </Modal.Header>

      <Modal.Body style={{ background: '#fff' }}>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <form onSubmit={handleSubmit}>
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label" style={{ color: '#cc444b' }}>Nombre del producto *</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: '#cc444b' }}>Precio *</label>
              <div className="input-group">
                <span className="input-group-text">$</span>
                <input
                  type="number"
                  className="form-control"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label" style={{ color: '#cc444b' }}>Categoría *</label>
              <select
                className="form-select"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                required
              >
                <option value="">Seleccione una categoría</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: '#cc444b' }}>Disponibilidad *</label>
              <select
                className="form-select"
                name="availabilityId"
                value={formData.availabilityId}
                onChange={handleInputChange}
                required
              >
                <option value="">Seleccione disponibilidad</option>
                {availabilities.map(avail => (
                  <option key={avail.id} value={avail.id}>{avail.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label" style={{ color: '#cc444b' }}>Stock</label>
              <input
                type="number"
                className="form-control"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                min="0"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" style={{ color: '#cc444b' }}>URL de imagen</label>
              <input
                type="text"
                className="form-control"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                placeholder="https://ejemplo.com/imagen.jpg"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label" style={{ color: '#cc444b' }}>Descripción</label>
            <textarea
              className="form-control"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
            ></textarea>
          </div>

          <div className="d-flex justify-content-between mt-4">
            <Button
              variant="outline-secondary"
              onClick={() => setShowEditModal(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              style={{
                backgroundColor: "#cc444b",
                borderColor: "#cc444b"
              }}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Guardando...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle me-2"></i>
                  Guardar cambios
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default EditProductModal;