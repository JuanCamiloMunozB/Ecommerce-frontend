import axiosInstance from './axiosService';
import { getProductById } from './productService';
import type { CreateOrderRequest, Order, OrderStatus, DeliveryStatus, OrderWithStatus } from '../types/interfaces';

export interface PaymentMethod {
  id: number;
  name: string;
}

export interface ShippingOption {
  id: number;
  name: string;
  price: number;
}

export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const response = await axiosInstance.get('/api/payment-methods');
  return response.data;
};

export const getShippingOptions = async (): Promise<ShippingOption[]> => {
  const response = await axiosInstance.get('/api/shipping-options');
  return response.data;
};

export const createOrder = async (orderData: CreateOrderRequest): Promise<Order> => {
  const response = await axiosInstance.post('/api/orders', orderData);
  return response.data;
};

export const getUserOrders = async (userId: number): Promise<Order[]> => {
  const response = await axiosInstance.get(`/api/orders/user/${userId}`);
  return response.data;
};

// Nuevas funciones para manejar estados
export const getOrderStatusHistory = async (orderId: number): Promise<OrderStatus[]> => {
  const response = await axiosInstance.get(`/api/orders-status/order/${orderId}`);
  return response.data;
};

export const getDeliveryStatus = async (deliveryStatusId: number): Promise<DeliveryStatus> => {
  const response = await axiosInstance.get(`/api/delivery-statuses/${deliveryStatusId}`);
  return response.data;
};

export const getUserOrdersWithStatus = async (userId: number): Promise<OrderWithStatus[]> => {
  try {
    const orders = await getUserOrders(userId);
    
    const ordersWithStatus = await Promise.all(
      orders.map(async (order) => {
        try {
          // Obtener información completa de productos
          const productsWithDetails = await Promise.all(
            order.products.map(async (product) => {
              try {
                const productDetails = await getProductById(product.id);
                return {
                  ...product,
                  name: productDetails.name,
                  price: productDetails.price,
                  imageUrl: productDetails.imageUrl
                };
              } catch (error) {
                console.error(`Error fetching product ${product.id}:`, error);
                return {
                  ...product,
                  name: `Producto #${product.id}`,
                  price: 0
                };
              }
            })
          );

          const statusHistory = await getOrderStatusHistory(order.id);
          
          if (statusHistory.length > 0) {
            // Obtener el estado más reciente
            const latestStatus = statusHistory[statusHistory.length - 1];
            const deliveryStatus = await getDeliveryStatus(latestStatus.deliveryStatusId);
            
            // Obtener nombres para todo el historial
            const statusHistoryWithNames = await Promise.all(
              statusHistory.map(async (status) => {
                const deliveryStatusInfo = await getDeliveryStatus(status.deliveryStatusId);
                return {
                  ...status,
                  statusName: deliveryStatusInfo.name
                };
              })
            );
            
            return {
              ...order,
              products: productsWithDetails,
              currentStatus: deliveryStatus,
              statusHistory: statusHistoryWithNames
            };
          }
          
          return {
            ...order,
            products: productsWithDetails,
            currentStatus: { id: 0, name: 'Sin estado' },
            statusHistory: []
          };
        } catch (error) {
          console.error(`Error fetching status for order ${order.id}:`, error);
          return {
            ...order,
            currentStatus: { id: 0, name: 'Error al cargar estado' },
            statusHistory: []
          };
        }
      })
    );
    
    return ordersWithStatus;
  } catch (error) {
    console.error('Error fetching orders with status:', error);
    throw error;
  }
};