import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  token: string | null;
  isAuthenticated: boolean;
  roles: string[];
}

const initialState: UserState = {
  token: null,
  isAuthenticated: false,
  roles: [],
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
      // Decodifica el JWT para obtener el rol
      const payload = JSON.parse(atob(action.payload.split('.')[1]));
      state.roles = (payload?.authorities?.map((r: any) => {
        if (r.authority === 'ROLE_ADMIN') return 'admin';
        if (r.authority === 'ROLE_CLIENT') return 'client';
        return r.authority;
      })) || [];
    },
    clearToken: (state) => {
      state.token = null;
      state.isAuthenticated = false;
      state.roles = [];
    },
  },
});

export const { setToken, clearToken } = userSlice.actions;
export default userSlice.reducer;
