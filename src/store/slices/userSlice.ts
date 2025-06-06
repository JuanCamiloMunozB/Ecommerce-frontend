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
    console.log('JWT Payload:', payload);
    console.log('Authorities from token:', payload?.authorities);
    
    const roles = (payload?.authorities || []).map((r: Authority) => {
      console.log('Processing authority:', r);
      if (r.authority === 'ROLE_ADMIN') return 'admin';
      if (r.authority === 'ROLE_CLIENT') return 'client';
      return r.authority.replace('ROLE_', '').toLowerCase();
    });
    
    console.log('Decoded roles:', roles);
    return roles;
  } catch (error) {
    console.error('Token inválido al decodificar:', error);
    return [];
  }
}

const initialState: UserState = {
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  profile: null,
  roles: [],
  loading: false,
  error: null,
};

// Initialize roles from token if it exists
if (initialState.token) {
  initialState.roles = decodeTokenRoles(initialState.token);
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
      state.roles = decodeTokenRoles(action.payload);
      console.log('Setting roles in state:', state.roles);
      localStorage.setItem('token', action.payload);
    },
    setUserProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
      console.log('Setting user profile:', action.payload);
      console.log('Current roles in state:', state.roles);
    },
    clearToken: (state) => {
      state.token = null;
      state.isAuthenticated = false;
      state.profile = null;
      state.roles = [];
      localStorage.removeItem('token');
    },
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
    rehydrateUser: (state) => {
      const token = localStorage.getItem('token');
      if (token) {
        state.token = token;
        state.isAuthenticated = true;
        state.roles = decodeTokenRoles(token);
      }
    },
  },
});

export const { setToken, setUserProfile, clearToken, updateProfile, rehydrateUser } = userSlice.actions;
export default userSlice.reducer;