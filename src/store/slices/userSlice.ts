import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  token: string | null;
  isAuthenticated: boolean;
  roles: string[];
}

// Función para decodificar el token y extraer los roles
function decodeTokenRoles(token: string | null): string[] {
  if (!token) return [];
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return (payload?.authorities || []).map((r: any) => {
      if (r.authority === 'ROLE_ADMIN') return 'admin';
      if (r.authority === 'ROLE_CLIENT') return 'client';
      return r.authority;
    });
  } catch (e) {
    console.error('Token inválido al decodificar');
    return [];
  }
}

// Intentar recuperar el token desde localStorage
const tokenFromStorage = localStorage.getItem('jwt');
const rolesFromToken = decodeTokenRoles(tokenFromStorage);

const initialState: UserState = {
  token: tokenFromStorage,
  isAuthenticated: !!tokenFromStorage,
  roles: rolesFromToken,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem('jwt', action.payload);
      state.roles = decodeTokenRoles(action.payload);
    },
    clearToken: (state) => {
      state.token = null;
      state.isAuthenticated = false;
      state.roles = [];
      localStorage.removeItem('jwt');
    },
  },
});

export const { setToken, clearToken } = userSlice.actions;
export default userSlice.reducer;
