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

const initialState: UserState = {
  token: null,
  isAuthenticated: false,
  roles: [],
  profile: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
      state.roles = decodeTokenRoles(action.payload);
      // NO localStorage - Redux Persist maneja todo
    },
    clearToken: (state) => {
      state.token = null;
      state.isAuthenticated = false;
      state.roles = [];
      state.profile = null;
      // NO localStorage - Redux Persist maneja todo
    },
    setUserProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
      // NO localStorage - Redux Persist maneja todo
    },
    clearUserProfile: (state) => {
      state.profile = null;
    },
    rehydrateUser: (state) => {
      if (state.token) {
        state.isAuthenticated = true;
        state.roles = decodeTokenRoles(state.token);
        // NO localStorage - Solo actualizar el estado Redux
      }
    }
  },
});

export const { setToken, clearToken, setUserProfile, clearUserProfile, rehydrateUser } = userSlice.actions;
export default userSlice.reducer;