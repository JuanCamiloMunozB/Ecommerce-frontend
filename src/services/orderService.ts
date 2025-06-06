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
            order.products.map(async (product) => {
              try {
                // Ensure product.id is defined
                const productId = product.id ?? product.productId;
                const productDetails = await getProductById(productId);
                return {
                  id: productId,
                  quantity: product.quantity,
                  name: productDetails.name,
                  price: productDetails.price,
                  imageUrl: productDetails.imageUrl
                };
              } catch (error) {
                console.error(`Error fetching product ${product.id || product.productId}:`, error);
                const fallbackId = product.id ?? product.productId;
                return {
                  id: fallbackId,
                  quantity: product.quantity,
                  name: `Producto #${fallbackId}`,
                  price: product.price || 0,
                  imageUrl: ''
                };
              }
            })
          );

          // Obtener información de pago y envío
          const [paymentMethod, shippingOption] = await Promise.all([
            getPaymentMethodById(order.paymentMethodId).catch(() => ({ id: order.paymentMethodId, name: 'Método desconocido' })),
            getShippingOptionById(order.shippingOptionId).catch(() => ({ id: order.shippingOptionId, name: 'Envío desconocido', price: 0 }))
          ]);

          // Calcular subtotal (total - envío)
          const subtotal = order.totalPrice - (shippingOption.price || 0);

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
                  id: status.id,
                  deliveryStatusId: status.deliveryStatusId,
                  date: status.date,
                  statusName: deliveryStatusInfo.name
                };
              })
            );
            
            return {
              id: order.id,
              userId: order.userId,
              orderDate: order.orderDate,
              paymentMethodId: order.paymentMethodId,
              shippingOptionId: order.shippingOptionId,
              totalPrice: order.totalPrice,
              products: productsWithDetails,
              paymentMethod,
              shippingOption,
              subtotal,
              currentStatus: deliveryStatus,
              statusHistory: statusHistoryWithNames,
              statusUpdatedDate: latestStatus.date
            };
          }
          
          return {
            id: order.id,
            userId: order.userId,
            orderDate: order.orderDate,
            paymentMethodId: order.paymentMethodId,
            shippingOptionId: order.shippingOptionId,
            totalPrice: order.totalPrice,
            products: productsWithDetails,
            paymentMethod,
            shippingOption,
            subtotal,
            currentStatus: { id: 0, name: 'Sin estado' },
            statusHistory: []
          };
        } catch (error) {
          console.error(`Error fetching status for order ${order.id}:`, error);
          const fallbackProducts = order.products.map(p => ({
            id: p.id ?? p.productId,
            quantity: p.quantity,
            name: p.name || `Producto #${p.id || p.productId}`,
            price: p.price || p.unitPrice || 0,
            imageUrl: p.imageUrl || ''
          }));
          
          return {
            id: order.id,
            userId: order.userId,
            orderDate: order.orderDate,
            paymentMethodId: order.paymentMethodId,
            shippingOptionId: order.shippingOptionId,
            totalPrice: order.totalPrice,
            products: fallbackProducts,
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