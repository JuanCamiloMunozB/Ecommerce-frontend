import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Product, ProductsState } from '../../types/interfaces';

const initialState: ProductsState = {
  list: [],
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.list = action.payload;
    },
    clearProducts: (state) => {
      state.list = [];
    }
  },
});

export const { setProducts, clearProducts } = productsSlice.actions;
export default productsSlice.reducer;
