import { useState } from 'react';
import { deleteProduct } from '../../services/productService';
import { Alert } from 'react-bootstrap';
import DeleteProductModal from './DeleteProductModal';
import EditProductModal from './EditProductModal';
import AddToCartButton from './AddToCartButton';
import type { ProductItemProps } from '../../types/interfaces';

const ProductItem = ({ 
  product, 
  isAdmin, 
  refreshProducts,
  categories,
  availabilities,
  refreshCart,
  getImageUrl,
}: ProductItemProps) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; message: string } | null>(null);

  const handleEdit = () => {
    setShowEditModal(true);
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteProduct(product.id);
      setAlert({ type: 'success', message: 'Producto eliminado con éxito' });
      if (refreshProducts) {
        refreshProducts();
      }
    } catch (error) {
      setAlert({ type: 'danger', message: 'Error al eliminar el producto' });
      console.error('Error deleting product:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  return (
    <>
      {alert && (
        <Alert variant={alert.type} className="mt-2">
          {alert.message}
        </Alert>
      )}
      <div className="card h-100 shadow-sm">
        <img
          src={getImageUrl(product.imageUrl)}
          alt={product.name}
          className="card-img-top"
          style={{ objectFit: 'cover', height: '200px' }}
        />
        <div className="card-body">
          <h5 className="card-title text-accent">{product.name}</h5>
          <p className="card-text small">{product.description}</p>
          <p className="fw-bold">${product.price.toLocaleString()}</p>
          <p className="text-muted">Stock: {product.stock}</p>

          {isAdmin ? (
            <div className="mt-3 d-flex justify-content-between">
              <button 
                className="btn btn-sm" 
                style={{
                  borderColor: "#cc444b",
                  color: "#cc444b",
                  backgroundColor: "#ffffff"
                }}
                onClick={handleEdit}
              >
                <i className="bi bi-pencil me-1"></i>
                Editar
              </button>
              <button 
                className="btn btn-sm" 
                style={{
                  backgroundColor: "#cc444b",
                  color: "#ffffff"
                }}
                onClick={handleDeleteClick}
              >
                <i className="bi bi-trash me-1"></i>
                Eliminar
              </button>
            </div>
          ) : (
            <div className="mt-3">
              {refreshCart && (
                <AddToCartButton 
                  productId={product.id} 
                  refreshCart={refreshCart}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de eliminación */}
      <DeleteProductModal
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
        product={product}
        handleConfirmDelete={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      {/* Modal de edición */}
      <EditProductModal
        showEditModal={showEditModal}
        setShowEditModal={setShowEditModal}
        product={product}
        categories={categories}
        availabilities={availabilities}
        refreshProducts={refreshProducts}
        getImageUrl={getImageUrl}
      />
    </>
  );
};

export default ProductItem;