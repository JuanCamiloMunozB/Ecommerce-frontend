import axiosInstance from './axiosService';
import type { UserProfile } from '../types/interfaces';

export const getUserProfile = async (userId: number): Promise<UserProfile> => {
  const response = await axiosInstance.get(`/api/users/${userId}/profile`);
  return response.data;
};