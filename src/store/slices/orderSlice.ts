import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { getUserOrdersWithStatus, createOrder as createOrderApi } from '../../services/orderService';
import type { Order, CreateOrderRequest, OrderWithStatus } from '../../types/interfaces';

interface OrderState {
  orders: OrderWithStatus[];
  loading: boolean;
  error: string | null;
  createOrderLoading: boolean;
  createOrderError: string | null;
}

const initialState: OrderState = {
  orders: [],
  loading: false,
  error: null,
  createOrderLoading: false,
  createOrderError: null,
};

// Async thunks
export const fetchUserOrders = createAsyncThunk(
  'orders/fetchUserOrders',
  async (userId: number, { rejectWithValue }) => {
    try {
      const orders = await getUserOrdersWithStatus(userId);
      return orders;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Error al cargar las órdenes');
    }
  }
);

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData: CreateOrderRequest, { rejectWithValue }) => {
    try {

      const newOrder = await createOrderApi(orderData);
      return newOrder;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Error al crear la orden');
    }
  }
);

export const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderError: (state) => {
      state.error = null;
    },
    clearCreateOrderError: (state) => {
      state.createOrderError = null;
    },
    resetCreateOrderState: (state) => {
      state.createOrderLoading = false;
      state.createOrderError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch user orders
      .addCase(fetchUserOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action: PayloadAction<OrderWithStatus[]>) => {
        state.loading = false;
        state.orders = action.payload;
        state.error = null;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create order
      .addCase(createOrder.pending, (state) => {
        state.createOrderLoading = true;
        state.createOrderError = null;
      })
      .addCase(createOrder.fulfilled, (state, action: PayloadAction<Order>) => {
        state.createOrderLoading = false;
        // Agregar la nueva orden sin estado por ahora (se actualizará en el próximo fetch)
        console.log('Nueva orden creada:', action.payload);
        const newOrderWithStatus: OrderWithStatus = {
          id: action.payload.id,
          userId: action.payload.userId,
          orderDate: action.payload.orderDate,
          paymentMethodId: action.payload.paymentMethodId,
          shippingOptionId: action.payload.shippingOptionId,
          totalPrice: action.payload.totalPrice,
          products: action.payload.products.map(product => ({
            id: product.id,
            quantity: product.quantity,
            name: product.name || product.productName,
            price: product.price || product.unitPrice,
            imageUrl: product.imageUrl || ''
          })),
          currentStatus: { id: 1, name: 'Pendiente' }, // Estado por defecto
          statusHistory: []
        };
        state.orders.unshift(newOrderWithStatus);
        state.createOrderError = null;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.createOrderLoading = false;
        state.createOrderError = action.payload as string;
      });
  },
});

export const { clearOrderError, clearCreateOrderError, resetCreateOrderState } = orderSlice.actions;
export default orderSlice.reducer;