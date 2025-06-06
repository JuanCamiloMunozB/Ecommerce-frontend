import React from 'react';
import { useAppSelector } from '../../hooks/store';
import CartItem from './CartItem';
import { Button, Alert } from 'react-bootstrap';
import { clearCart as clearCartApi } from '../../services/cartService';
import { clearCart } from '../../store/slices/cartSlice';
import { useAppDispatch } from '../../hooks/store';
import CheckoutForm from '../order/CheckoutForm';

interface CartListProps {
  refreshCart: () => void;
}

const CartList: React.FC<CartListProps> = ({ refreshCart }) => {
  const { items, totalAmount, loading, error } = useAppSelector(state => state.cart);
  const dispatch = useAppDispatch();
  const [isClearing, setIsClearing] = React.useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = React.useState(false);
  const [checkoutStatus, setCheckoutStatus] = React.useState<{ success?: boolean; message: string } | null>(null);

  const handleClearCart = async () => {
    if (window.confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
      setIsClearing(true);
      try {
        await clearCartApi();
        dispatch(clearCart());
        refreshCart();
      } catch (err) {
        console.error('Error clearing cart:', err);
      } finally {
        setIsClearing(false);
      }
    }
  };

  const handleCheckout = () => {
    setShowCheckoutForm(true);
  };

  const handleCheckoutSuccess = async () => {
    setCheckoutStatus({ success: true, message: 'Compra realizada con éxito. Gracias por tu pedido.' });
    
    // Cerrar el modal después de un delay más largo para permitir que Redux se actualice
    setTimeout(() => {
      setShowCheckoutForm(false);
    }, 500);
    
    // Limpiar carrito después de checkout exitoso
    try {
      await clearCartApi();
      dispatch(clearCart());
      refreshCart();
    } catch (err) {
      console.error('Error clearing cart after checkout:', err);
    }
  };

  const handleCheckoutClose = () => {
    // Forzar limpieza del estado al cerrar manualmente
    setShowCheckoutForm(false);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-accent" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando tu carrito...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        Error al cargar el carrito: {error}
      </Alert>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-cart-x fs-1 text-muted"></i>
        <p className="mt-3">Tu carrito está vacío</p>
        <p className="text-muted">Agrega productos desde nuestro catálogo.</p>
      </div>
    );
  }

  return (
    <div>
      {checkoutStatus && (
        <Alert 
          variant={checkoutStatus.success ? "success" : "danger"}
          dismissible
          onClose={() => setCheckoutStatus(null)}
        >
          {checkoutStatus.message}
        </Alert>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Productos en tu carrito</h5>
        <Button 
          variant="outline-danger" 
          size="sm"
          onClick={handleClearCart}
          disabled={isClearing}
        >
          {isClearing ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Vaciando...
            </>
          ) : (
            <>
              <i className="bi bi-trash me-1"></i>
              Vaciar carrito
            </>
          )}
        </Button>
      </div>

      <div className="cart-items mb-4">
        {items.map((item, index) => (
          <CartItem 
            key={`cart-item-${item.productId}-${index}`} 
            {...item} 
            refreshCart={refreshCart} 
          />
        ))}
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Total:</h5>
            <h4 className="text-accent mb-0">${totalAmount.toLocaleString()}</h4>
          </div>
        </div>
      </div>

      <div className="d-grid">
        <Button 
          style={{
            backgroundColor: "#cc444b",
            borderColor: "#cc444b"
          }}
          size="lg"
          onClick={handleCheckout}
        >
          <i className="bi bi-credit-card me-2"></i>
          Proceder al pago
        </Button>
      </div>

      <CheckoutForm 
        show={showCheckoutForm}
        onHide={handleCheckoutClose}
        totalAmount={totalAmount}
        onCheckoutSuccess={handleCheckoutSuccess}
      />
    </div>
  );
};

export default CartList;