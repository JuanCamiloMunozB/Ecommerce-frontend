import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './store';
import { rehydrateUser } from '../store/slices/userSlice';
import { addTokenInterceptor } from '../services/axiosService';
import axiosInstance from '../services/axiosService';

export const usePersistenceManager = () => {
  const dispatch = useAppDispatch();
  const { token, isAuthenticated } = useAppSelector(state => state.user);

  useEffect(() => {
    // Rehidratar estado del usuario
    dispatch(rehydrateUser());
  }, [dispatch]);

  useEffect(() => {
    // Configurar interceptor cuando hay token
    if (token && isAuthenticated) {
      addTokenInterceptor(axiosInstance);
    }
  }, [token, isAuthenticated]);

  return { isAuthenticated };
};