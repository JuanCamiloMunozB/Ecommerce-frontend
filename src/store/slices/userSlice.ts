import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { UserState, UserProfile } from '../../types/interfaces';
interface Authority {
  authority: string;
}

function decodeTokenRoles(token: string | null): string[] {
  if (!token) return [];
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return (payload?.authorities || []).map((r: Authority) => {
      if (r.authority === 'ROLE_ADMIN') return 'admin';
      if (r.authority === 'ROLE_CLIENT') return 'client';
      return r.authority;
    });
  } catch {
    console.error('Token inválido al decodificar');
    return [];
  }
}

const initialState: UserState = {
  profile: null,
  roles: [],
  isAuthenticated: false,
  loading: false,
  error: null,
  token: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    clearToken: (state) => {
      state.token = null;
    },
    setUserProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
    },
    clearUserProfile: (state) => {
      state.profile = null;
    },
    rehydrateUser: (state) => {
      if (state.token) {
        state.isAuthenticated = true;
        state.roles = decodeTokenRoles(state.token);
      }
    },
    setUserLoading: (state, action) => {
      state.loading = action.payload;
    },
    setUserError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    checkAuthStatus: (state) => {
      if (state.token) {
        try {
          state.roles = decodeTokenRoles(state.token);
          state.isAuthenticated = true;
        } catch (error) {
          state.token = null;
          state.isAuthenticated = false;
          state.roles = [];
        }
      }
    },
  },
});

export const { setToken, clearToken, setUserProfile, clearUserProfile, rehydrateUser, setUserLoading, setUserError, checkAuthStatus } = userSlice.actions;
export default userSlice.reducer;