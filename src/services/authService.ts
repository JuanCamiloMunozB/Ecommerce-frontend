import axiosInstance from './axiosService';

interface RegisterData {
  username: string;
  email: string;
  password: string;
  address: string;
}

interface LoginData {
  username: string;
  password: string;
}

interface LoginResponse {
  id: number;
  username: string;
  email: string;
  password: string;
  address: string;
  shoppingCartId: number;
  notificationsIds: number[];
  ordersIds: number[];
  rolesIds: number[];
  jwt: string;
}

export const loginUser = async (data: LoginData): Promise<LoginResponse> => {
  const response = await axiosInstance.post('/api/auth/login', data);
  return response.data;
};

export const registerUser = async (data: RegisterData): Promise<{ message: string }> => {
  const response = await axiosInstance.post('/api/register', data);
  return response.data;
};
