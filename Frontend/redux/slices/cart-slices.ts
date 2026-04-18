// @ts-nocheck
import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cartdata: [], // changed from {} to []
  },
  reducers: {
    addToCart: (state, action) => {
      state.cartdata.push(action.payload); // add new item to cart
    },
    removeById: (state, action) => {
      state.cartdata = state.cartdata.filter(item => item.id !== action.payload);
    },
    clearCart: (state) => {
      state.cartdata = [];
    },
  },
});

// Export all actions
export const { addToCart, removeById, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
