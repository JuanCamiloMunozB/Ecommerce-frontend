import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { UserState, UserProfile } from '../../types/interfaces';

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
  profile: null,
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
      state.profile = null;
      localStorage.removeItem('jwt');
      localStorage.removeItem('userId');
    },
    setUserProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
    },
    clearUserProfile: (state) => {
      state.profile = null;
    }
  },
});

export const { setToken, clearToken, setUserProfile } = userSlice.actions;
export default userSlice.reducer;
