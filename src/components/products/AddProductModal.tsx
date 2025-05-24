import React, { useState } from 'react';
import { Modal, Alert } from 'react-bootstrap';
import { createProduct } from '../../services/productService';

interface AddProductModalProps {
    show: boolean;
    onHide: () => void;
    categories: any[];
    availabilities: any[];
    refreshProducts: () => void;
}

const AddProductModal: React.FC<AddProductModalProps> = ({ 
    show, 
    onHide,
    categories,
    availabilities,
    refreshProducts
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        image: '',
        categoryId: '',
        availabilityId: ''
    });
    const [alert, setAlert] = useState<{ type: 'success' | 'danger', message: string } | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validate form
        if (!formData.name || !formData.price || !formData.categoryId || !formData.availabilityId) {
            setAlert({ type: 'danger', message: 'Por favor complete todos los campos requeridos.' });
            return;
        }
        
        // Format data for API
        const productData = {
            ...formData,
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock),
            categoryId: parseInt(formData.categoryId),
            availabilityId: parseInt(formData.availabilityId),
            imageUrl: formData.image
        };
        // Remove 'image' property if present
        delete (productData as any).image;
        
        setIsLoading(true);
        setAlert(null);
        try {
            await createProduct(productData);
            setAlert({ type: 'success', message: 'Producto agregado con éxito!' });
            setTimeout(() => {
                setAlert(null);
                refreshProducts(); // Refresh the product list
                onHide();
            }, 1500);
            // Este es un buen lugar para refrescar la lista de productos
        } catch (error) {
            setAlert({ type: 'danger', message: 'Error al agregar el producto. Intente nuevamente.' });
            console.error('Error creating product:', error);
        } finally {
            setIsLoading(false);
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
                            <label className="form-label" style={{ color: '#cc444b' }}>URL de imagen</label>
                            <input
                                type="url"
                                className="form-control"
                                name="image"
                                value={formData.image}
                                onChange={handleChange}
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
                            disabled={isLoading}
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