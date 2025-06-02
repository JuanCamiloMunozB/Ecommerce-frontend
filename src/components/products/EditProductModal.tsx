import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, Alert } from 'react-bootstrap';
import { updateProduct, uploadProductImage } from '../../services/productService';
import type { EditProductModalProps } from '../../types/interfaces';

const EditProductModal: React.FC<EditProductModalProps> = ({
  showEditModal,
  setShowEditModal,
  product,
  categories = [],
  availabilities = [],
  refreshProducts,
  getImageUrl = (imageUrl: string) => imageUrl
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    categoryId: '',
    availabilityId: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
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
        categoryId: String(product.categoryId) || '',
        availabilityId: String(product.availabilityId) || ''
      });
      setCurrentImageUrl(product.imageUrl || '');
      // Limpiar estados de imagen cuando se abre el modal
      setSelectedImage(null);
      setImagePreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [product]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        setError('Por favor seleccione un archivo de imagen válido.');
        return;
      }

      // Validar tamaño (máximo 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('La imagen debe ser menor a 10MB.');
        return;
      }

      setSelectedImage(file);
      
      // Crear preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!selectedImage) return null;

    setImageUploading(true);
    try {
      const imageUrl = await uploadProductImage(selectedImage);
      return imageUrl;
    } catch (error) {
      setError('Error al subir la imagen. Intente nuevamente.');
      return null;
    } finally {
      setImageUploading(false);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeCurrentImage = () => {
    setCurrentImageUrl('');
    setFormData(prev => ({ ...prev, imageUrl: '' }));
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
      let imageUrl = currentImageUrl;

      // Subir nueva imagen si se seleccionó una
      if (selectedImage) {
        const uploadedImageUrl = await uploadImage();
        if (uploadedImageUrl) {
          imageUrl = uploadedImageUrl;
        } else {
          setIsLoading(false);
          return; // Error en la subida de imagen
        }
      }

      // Convertir valores a los tipos correctos
      const updatedProduct = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: formData.stock ? parseInt(formData.stock) : 0,
        categoryId: parseInt(formData.categoryId),
        availabilityId: parseInt(formData.availabilityId),
        imageUrl: imageUrl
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

  const getImageToShow = () => {
    if (imagePreview) return imagePreview;
    if (currentImageUrl) return getImageUrl(currentImageUrl);
    return '';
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
        {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess(null)} dismissible>{success}</Alert>}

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
              <label className="form-label" style={{ color: '#cc444b' }}>Nueva imagen del producto</label>
              <input
                ref={fileInputRef}
                type="file"
                className="form-control"
                accept="image/*"
                onChange={handleImageSelect}
              />
              <small className="text-muted">Formatos: JPG, PNG, GIF. Máximo 10MB</small>
            </div>
          </div>

          {/* Imagen actual o preview */}
          {getImageToShow() && (
            <div className="row mb-3">
              <div className="col-12">
                <label className="form-label" style={{ color: '#cc444b' }}>
                  {imagePreview ? 'Nueva imagen (vista previa)' : 'Imagen actual'}
                </label>
                <div className="position-relative d-inline-block">
                  <img 
                    src={getImageToShow()} 
                    alt="Product" 
                    style={{ 
                      maxWidth: '200px', 
                      maxHeight: '200px', 
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: '2px solid #cc444b'
                    }} 
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger position-absolute top-0 end-0"
                    style={{ transform: 'translate(50%, -50%)' }}
                    onClick={imagePreview ? removeImage : removeCurrentImage}
                  >
                    <i className="bi bi-x"></i>
                  </button>
                </div>
                {imagePreview && (
                  <div className="mt-2">
                    <small className="text-success">
                      <i className="bi bi-info-circle me-1"></i>
                      Se reemplazará la imagen actual al guardar
                    </small>
                  </div>
                )}
              </div>
            </div>
          )}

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
              disabled={isLoading || imageUploading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              style={{
                backgroundColor: "#cc444b",
                borderColor: "#cc444b"
              }}
              disabled={isLoading || imageUploading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  {imageUploading ? 'Subiendo imagen...' : 'Guardando...'}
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