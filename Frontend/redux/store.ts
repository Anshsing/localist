// src/store/index.js
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cart-slices';
import locationReducer from './slices/locationSlice';
import userSlice from './slices/user-slices';

const store = configureStore({
  reducer: {
    location: locationReducer,
    cart: cartReducer, 
    user: userSlice,
  },
});

export default store;
