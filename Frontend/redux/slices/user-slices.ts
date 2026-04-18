// @ts-nocheck
import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: {
    userData: null,
  },
  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload;
    },
    clearUserData: (state) => {
      state.userData = null;
    }
  },
});

// Export all actions
export const { setUserData, clearUserData } = userSlice.actions;
export default userSlice.reducer;
