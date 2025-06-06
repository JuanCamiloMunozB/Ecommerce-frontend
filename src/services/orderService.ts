import axiosInstance from './axiosService';
import { getProductById } from './productService';
import type { CreateOrderRequest, Order, OrderStatus, DeliveryStatus, OrderWithStatus, PaymentMethod, ShippingOption } from '../types/interfaces';

// Export types for external use
export type { PaymentMethod, ShippingOption } from '../types/interfaces';

export const getPaymentMethods = async (): Promise<PaymentMethod[]> => {
  const response = await axiosInstance.get('/api/payment-methods');
  return response.data;
};

export const getShippingOptions = async (): Promise<ShippingOption[]> => {
  const response = await axiosInstance.get('/api/shipping-options');
  return response.data;
};

export const createOrder = async (orderData: CreateOrderRequest): Promise<Order> => {
  try {
    // Ensure orderDate is set if not provided
    const orderWithDate = {
      ...orderData,
      orderDate: orderData.orderDate || new Date().toISOString()
    };
    
    const response = await axiosInstance.post('/api/orders', orderWithDate);
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

export const getUserOrders = async (userId: number): Promise<Order[]> => {
  const response = await axiosInstance.get(`/api/orders/user/${userId}`);
  return response.data;
};

export const getOrderStatusHistory = async (orderId: number): Promise<OrderStatus[]> => {
  const response = await axiosInstance.get(`/api/orders-status/order/${orderId}`);
  return response.data;
};

export const getDeliveryStatus = async (deliveryStatusId: number): Promise<DeliveryStatus> => {
  const response = await axiosInstance.get(`/api/delivery-statuses/${deliveryStatusId}`);
  return response.data;
};
export const getPaymentMethodById = async (paymentMethodId: number): Promise<PaymentMethod> => {
  const response = await axiosInstance.get(`/api/payment-methods/${paymentMethodId}`);
  return response.data;
};

export const getShippingOptionById = async (shippingOptionId: number): Promise<ShippingOption> => {
  const response = await axiosInstance.get(`/api/shipping-options/${shippingOptionId}`);
  return response.data;
};

export const getUserOrdersWithStatus = async (userId: number): Promise<OrderWithStatus[]> => {
  try {
    const orders = await getUserOrders(userId);
    
    const ordersWithStatus = await Promise.all(
      orders.map(async (order): Promise<OrderWithStatus> => {
        try {
          // Obtener información completa de productos
          const productsWithDetails = await Promise.all(
            order.products.map(async (product: any) => {
              try {
                const productDetails = await getProductById(product.id);
                return {
                  ...product,
                  name: productDetails.name,
                  price: productDetails.price,
                  imageUrl: productDetails.imageUrl
                };
              } catch {
                return {
                  ...product,
                  name: `Producto #${product.id}`,
                  price: 0,
                  imageUrl: ''
                };
              }
            })
          );

          // Obtener historial de estados y estado actual
          const [statusHistory, paymentMethod, shippingOption] = await Promise.all([
            getOrderStatusHistory(order.id).catch(() => []),
            getPaymentMethodById(order.paymentMethodId).catch(() => ({ id: order.paymentMethodId, name: 'Método desconocido' })),
            getShippingOptionById(order.shippingOptionId).catch(() => ({ id: order.shippingOptionId, name: 'Envío desconocido', price: 0 }))
          ]);

          // Debug: Log the status history structure
          console.log(`Order ${order.id} status history:`, statusHistory);

          // Enriquecer el historial de estados con nombres de estados
          const enrichedStatusHistory = await Promise.all(
            statusHistory.map(async (status: any) => {
              try {
                const deliveryStatus = await getDeliveryStatus(status.deliveryStatusId);
                return {
                  orderId: status.orderId,
                  deliveryStatusId: status.deliveryStatusId,
                  date: status.date,
                  statusName: deliveryStatus.name
                };
              } catch (error) {
                console.warn(`Could not get delivery status name for status ${status.deliveryStatusId}:`, error);
                return {
                  orderId: status.orderId,
                  deliveryStatusId: status.deliveryStatusId,
                  date: status.date,
                  statusName: `Estado #${status.deliveryStatusId}`
                };
              }
            })
          );

          // Ordenar el historial por fecha (más reciente primero)
          const sortedStatusHistory = enrichedStatusHistory.sort((a, b) => 
            new Date(b.date).getTime() - new Date(a.date).getTime()
          );

          // Obtener el estado actual (el más reciente del historial)
          let currentStatus: DeliveryStatus | undefined;
          if (sortedStatusHistory.length > 0) {
            const latestStatus = sortedStatusHistory[0];
            try {
              currentStatus = await getDeliveryStatus(latestStatus.deliveryStatusId);
            } catch {
              currentStatus = {
                id: latestStatus.deliveryStatusId,
                name: latestStatus.statusName || 'Estado desconocido'
              };
            }
          }

          // Calcular subtotal si es necesario
          const calculatedSubtotal = order.totalPrice - (shippingOption?.price || 0);

          return {
            ...order,
            products: productsWithDetails,
            currentStatus,
            statusHistory: sortedStatusHistory,
            paymentMethod,
            shippingOption,
            subtotal: calculatedSubtotal
          };
        } catch (error) {
          console.error(`Error processing order ${order.id}:`, error);
          const fallbackProducts = order.products.map((p: any) => ({
            ...p,
            name: `Producto #${p.id}`,
            price: 0,
            imageUrl: ''
          }));

          return {
            ...order,
            products: fallbackProducts,
            currentStatus: undefined,
            statusHistory: [],
            paymentMethod: undefined,
            shippingOption: undefined
          };
        }
      })
    );

    return ordersWithStatus;
  } catch (error) {
    console.error('Error fetching user orders with status:', error);
    throw error;
  }
};