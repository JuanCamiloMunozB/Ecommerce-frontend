import axios, { type AxiosInstance } from 'axios';
import { store } from '../store/store';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: 'http://localhost:8080/g1/tulios/backend',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const addTokenInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.request.use(
    (config) => {
      const state = store.getState();
      const token = state.user.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
};

addTokenInterceptor(axiosInstance);

export default axiosInstance;
