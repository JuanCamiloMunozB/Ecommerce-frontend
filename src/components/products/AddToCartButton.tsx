import React, { useState } from 'react';
import { Button } from 'react-bootstrap';
import { addToCart } from '../../services/cartService';
import type { AddToCartButtonProps } from '../../types/interfaces';


const AddToCartButton: React.FC<AddToCartButtonProps> = ({ productId, refreshCart }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAddToCart = async () => {
    setIsLoading(true);
    try {
      await addToCart(productId, 1);
      setSuccess(true);
      refreshCart();
      
      // Reset success state after 1.5 seconds
      setTimeout(() => {
        setSuccess(false);
      }, 1500);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      className="w-100"
      style={{
        backgroundColor: success ? "#28a745" : "#cc444b",
        borderColor: success ? "#28a745" : "#cc444b",
        transition: "all 0.3s ease"
      }}
      disabled={isLoading}
      onClick={handleAddToCart}
    >
      {isLoading ? (
        <>
          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Agregando...
        </>
      ) : success ? (
        <>
          <i className="bi bi-check-circle me-2"></i>
          ¡Agregado!
        </>
      ) : (
        <>
          <i className="bi bi-cart-plus me-2"></i>
          Agregar al carrito
        </>
      )}
    </Button>
  );
};

export default AddToCartButton;
