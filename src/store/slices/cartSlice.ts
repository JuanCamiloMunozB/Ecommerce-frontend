import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CartItemWithProductDetails, CartState } from '../../types/interfaces';

const initialState: CartState = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
  loading: false,
  error: null,
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setCartError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setCartItems: (state, action: PayloadAction<CartItemWithProductDetails[]>) => {
      state.items = action.payload;
      state.totalAmount = action.payload.reduce((total, item) => total + item.totalPrice, 0);
      state.totalItems = action.payload.reduce((total, item) => total + item.quantity, 0);
    },
    addCartItem: (state, action: PayloadAction<CartItemWithProductDetails>) => {
      const existingItem = state.items.find(item => item.productId === action.payload.productId);
      
      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
        existingItem.totalPrice = existingItem.quantity * existingItem.price;
      } else {
        state.items.push(action.payload);
      }
      
      state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
      state.totalItems = state.items.reduce((total, item) => total + item.quantity, 0);
    },
    updateCartItem: (state, action: PayloadAction<{ productId: number; quantity: number }>) => {
      const item = state.items.find(item => item.productId === action.payload.productId);
      if (item) {
        item.quantity = action.payload.quantity;
        item.totalPrice = item.quantity * item.price;
        state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
        state.totalItems = state.items.reduce((total, item) => total + item.quantity, 0);
      }
    },
    removeCartItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(item => item.productId !== action.payload);
      state.totalAmount = state.items.reduce((total, item) => total + item.totalPrice, 0);
      state.totalItems = state.items.reduce((total, item) => total + item.quantity, 0);
    },
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalItems = 0;
    }
  }
});

export const { 
  setCartLoading, 
  setCartError, 
  setCartItems, 
  addCartItem, 
  updateCartItem, 
  removeCartItem, 
  clearCart 
} = cartSlice.actions;

export default cartSlice.reducer;
