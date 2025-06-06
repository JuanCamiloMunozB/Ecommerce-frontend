import React, { useState } from 'react';
import { useAppDispatch } from '../../hooks/store';
import { removeCartItem } from '../../store/slices/cartSlice';
import { removeFromCart, updateCartItem } from '../../services/cartService';
import { Alert } from 'react-bootstrap';
import type { CartItemWithProductDetails } from '../../types/interfaces';

interface CartItemProps extends CartItemWithProductDetails {
  refreshCart: () => void;
}

const CartItem: React.FC<CartItemProps> = ({
  productId,
  quantity,
  totalPrice,
  productName = 'Producto',
  imageUrl,
  price,
  refreshCart
}) => {
  const dispatch = useAppDispatch();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localQuantity, setLocalQuantity] = useState(quantity);

  const unitPrice = price || (quantity > 0 ? totalPrice / quantity : 0);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newQuantity = parseInt(e.target.value);
    setLocalQuantity(newQuantity);
    handleUpdateQuantity(newQuantity);
  };

  const handleUpdateQuantity = async (newQuantity: number) => {
    setIsUpdating(true);
    setError(null);
    try {
      await updateCartItem(productId, newQuantity);
      refreshCart();
    } catch (err) {
      setError('Error al actualizar la cantidad');
      console.error('Error updating quantity:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async () => {
    setIsRemoving(true);
    setError(null);
    try {
      await removeFromCart(productId);
      dispatch(removeCartItem(productId));
      refreshCart();
    } catch (err) {
      setError('Error al eliminar el producto');
      console.error('Error removing item:', err);
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <>
      <div className="card mb-3 shadow-sm">
        {error && <Alert variant="danger" className="m-2 p-2">{error}</Alert>}
        <div className="row g-0">
          <div className="col-md-3">
            <img 
              src={imageUrl || 'https://via.placeholder.com/150'} 
              alt={productName}
              className="img-fluid rounded-start"
              style={{ height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div className="col-md-9">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <h5 className="card-title">{productName}</h5>
                <button 
                  className="btn btn-sm" 
                  onClick={handleRemove}
                  disabled={isRemoving}
                  style={{
                    color: "#cc444b",
                    backgroundColor: "transparent"
                  }}
                >
                  {isRemoving ? (
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  ) : (
                    <i className="bi bi-trash"></i>
                  )}
                </button>
              </div>
              <p className="card-text">
                <small className="text-muted">Precio unitario: ${unitPrice.toLocaleString()}</small>
              </p>
              <div className="d-flex justify-content-between align-items-center mt-2">
                <div className="d-flex align-items-center">
                  <label htmlFor={`quantity-${productId}`} className="me-2">Cantidad:</label>
                  <select 
                    id={`quantity-${productId}`}
                    className="form-select form-select-sm" 
                    style={{ width: '70px' }}
                    value={localQuantity}
                    onChange={handleQuantityChange}
                    disabled={isUpdating}
                  >
                    {[...Array(10)].map((_, i) => (
                      <option key={i+1} value={i+1}>{i+1}</option>
                    ))}
                  </select>
                  {isUpdating && (
                    <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
                  )}
                </div>
                <strong className="text-accent">Subtotal: ${totalPrice.toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CartItem;
