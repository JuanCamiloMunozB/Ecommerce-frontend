import axiosInstance from './axiosService';
import { getProductById } from './productService';
import type { CartItem, CartItemWithProductDetails } from '../types/interfaces';

// Obtener el carrito actual del usuario con los detalles de producto
export const getMyCart = async (): Promise<CartItemWithProductDetails[]> => {
  try {
    const response = await axiosInstance.get<CartItem[]>('/api/shopping-cart-detail/my-cart');
    
    // Fetch product details for each cart item
    const cartItems = await Promise.all(
      response.data.map(async (item: CartItem) => {
        try {
          const productDetails = await getProductById(item.productId);
          return {
            ...item,
            productName: productDetails.name,
            imageUrl: productDetails.imageUrl,
            price: productDetails.price // Individual price per unit
          };
        } catch (error) {
          console.error(`Error fetching product details for ID ${item.productId}:`, error);
          return {
            ...item,
            productName: 'Producto no disponible',
            imageUrl: '',
            price: item.totalPrice / item.quantity // Estimate price if details not available
          };
        }
      })
    );
    
    return cartItems;
  } catch (error) {
    console.error('Error fetching cart:', error);
    throw error;
  }
};

// Añadir un producto al carrito
export const addToCart = async (productId: number, quantity: number = 1) => {
  try {
    const response = await axiosInstance.post('/api/shopping-cart-detail/my-cart', {
      productId,
      quantity
    });
    return response.data;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
};

// Actualizar cantidad de un producto en el carrito
export const updateCartItem = async (productId: number, quantity: number) => {
  try {
    const response = await axiosInstance.put(`/api/shopping-cart-detail/my-cart/${productId}`, {
      quantity
    });
    return response.data;
  } catch (error) {
    console.error('Error updating cart item:', error);
    throw error;
  }
};

// Eliminar un producto del carrito
export const removeFromCart = async (productId: number) => {
  try {
    const response = await axiosInstance.delete(`/api/shopping-cart-detail/my-cart/${productId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
};

// Vaciar el carrito
export const clearCart = async () => {
  try {
    const response = await axiosInstance.delete('/api/shopping-cart-detail/my-cart');
    return response.data;
  } catch (error) {
    console.error('Error clearing cart:', error);
    throw error;
  }
};
