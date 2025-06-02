import axiosInstance from './axiosService';
import type { UserProfile } from '../types/interfaces';

export const getUserProfile = async (userId: number): Promise<UserProfile> => {
  const response = await axiosInstance.get(`/api/users/${userId}/profile`);
  return response.data;
};

export interface UpdateUserProfileRequest {
  username: string;
  email: string;
  password: string | null;
  address: string;
}

export interface UpdateUserProfileResponse {
  id: number;
  username: string;
  email: string;
  address: string;
  shoppingCartId: number;
  notificationsIds: number[];
  ordersIds: number[];
  rolesIds: number[];
  jwt: string;
}


export const updateUserProfile = async (userId: number, profileData: UpdateUserProfileRequest): Promise<UpdateUserProfileResponse> => {
  try {
    const response = await axiosInstance.put(`/api/users/${userId}/profile`, profileData);
    return response.data;
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    throw new Error(error.response?.data?.message || 'Error al actualizar el perfil');
  }
};