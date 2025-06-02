import React, { useState, useRef } from 'react';
import { Modal, Alert } from 'react-bootstrap';
import { createProduct, uploadProductImage } from '../../services/productService';
import type { AddProductModalProps } from '../../types/interfaces';

const AddProductModal: React.FC<AddProductModalProps> = ({ 
    show, 
    onHide,
    categories,
    availabilities,
    refreshProducts
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [imageUploading, setImageUploading] = useState(false);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        categoryId: '',
        availabilityId: ''
    });
    const [alert, setAlert] = useState<{ type: 'success' | 'danger', message: string } | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validar tipo de archivo
            if (!file.type.startsWith('image/')) {
                setAlert({ type: 'danger', message: 'Por favor seleccione un archivo de imagen válido.' });
                return;
            }

            // Validar tamaño (máximo 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setAlert({ type: 'danger', message: 'La imagen debe ser menor a 10MB.' });
                return;
            }

            setSelectedImage(file);
            
            // Crear preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const uploadImage = async (): Promise<string | null> => {
        if (!selectedImage) return null;

        setImageUploading(true);
        try {
            const imageUrl = await uploadProductImage(selectedImage);
            return imageUrl;
        } catch (error) {
            setAlert({ type: 'danger', message: 'Error al subir la imagen. Intente nuevamente.' });
            return null;
        } finally {
            setImageUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validate form
        if (!formData.name || !formData.price || !formData.categoryId || !formData.availabilityId) {
            setAlert({ type: 'danger', message: 'Por favor complete todos los campos requeridos.' });
            return;
        }

        // Validar que se haya seleccionado una imagen
        if (!selectedImage) {
            setAlert({ type: 'danger', message: 'Por favor seleccione una imagen para el producto.' });
            return;
        }
        
        setIsLoading(true);
        setAlert(null);
        
        try {
            const uploadedImageUrl = await uploadImage();
            if (!uploadedImageUrl) {
                setIsLoading(false);
                return; // Error en la subida de imagen
            }

            // Format data for API
            const productData = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock) || 0,
                categoryId: parseInt(formData.categoryId),
                availabilityId: parseInt(formData.availabilityId),
                imageUrl: uploadedImageUrl
            };
            
            await createProduct(productData);
            setAlert({ type: 'success', message: 'Producto agregado con éxito!' });
            
            // Reset form
            setFormData({
                name: '',
                description: '',
                price: '',
                stock: '',
                categoryId: '',
                availabilityId: ''
            });
            setSelectedImage(null);
            setImagePreview('');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            setTimeout(() => {
                setAlert(null);
                refreshProducts();
                onHide();
            }, 1500);
        } catch (error) {
            setAlert({ type: 'danger', message: 'Error al agregar el producto. Intente nuevamente.' });
            console.error('Error creating product:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const removeImage = () => {
        setSelectedImage(null);
        setImagePreview('');
        setFormData(prev => ({ ...prev, imageUrl: '' }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered backdrop="static" size="lg">
            <Modal.Header style={{ background: '#fff', borderBottom: '1px solid #ffebec' }}>
                <Modal.Title style={{ color: '#cc444b', fontWeight: 600 }}>
                    <i className="bi bi-plus-circle me-2"></i>
                    Agregar nuevo producto
                </Modal.Title>
                <button 
                    type="button" 
                    className="btn-close" 
                    onClick={onHide}
                    aria-label="Close"
                ></button>
            </Modal.Header>
            <Modal.Body style={{ background: '#fff' }}>
                {alert && (
                    <Alert variant={alert.type} onClose={() => setAlert(null)} dismissible>
                        {alert.message}
                    </Alert>
                )}
                <form onSubmit={handleSubmit}>
                    <div className="row mb-3">
                        <div className="col-md-6">
                            <label className="form-label" style={{ color: '#cc444b' }}>Nombre del producto *</label>
                            <input
                                type="text"
                                className="form-control"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Nombre del producto"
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
                                    onChange={handleChange}
                                    placeholder="0.00"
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
                                onChange={handleChange}
                                required
                            >
                                <option value="">Seleccionar categoría</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label" style={{ color: '#cc444b' }}>Disponibilidad *</label>
                            <select
                                className="form-select"
                                name="availabilityId"
                                value={formData.availabilityId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Seleccionar disponibilidad</option>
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
                                onChange={handleChange}
                                placeholder="Cantidad disponible"
                                min="0"
                            />
                        </div>
                        <div className="col-md-6">
                            <label className="form-label" style={{ color: '#cc444b' }}>Imagen del producto</label>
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

                    {/* Preview de imagen */}
                    {imagePreview && (
                        <div className="row mb-3">
                            <div className="col-12">
                                <label className="form-label" style={{ color: '#cc444b' }}>Vista previa</label>
                                <div className="position-relative d-inline-block">
                                    <img 
                                        src={imagePreview} 
                                        alt="Preview" 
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
                                        onClick={removeImage}
                                    >
                                        <i className="bi bi-x"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    <div className="mb-3">
                        <label className="form-label" style={{ color: '#cc444b' }}>Descripción</label>
                        <textarea
                            className="form-control"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Descripción del producto"
                        ></textarea>
                    </div>
                    
                    <div className="d-flex justify-content-between mt-4">
                        <button
                            type="button"
                            className="btn"
                            style={{
                                border: "1px solid #cc444b",
                                color: "#cc444b", 
                                backgroundColor: "#ffffff"
                            }}
                            onClick={onHide}
                            disabled={isLoading || imageUploading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn"
                            style={{
                                backgroundColor: "#cc444b",
                                color: "#ffffff"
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
                                    Guardar producto
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </Modal.Body>
        </Modal>
    );
};

export default AddProductModal;