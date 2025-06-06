import axiosInstance from './axiosService';
import type { DeliveryStatusData } from '../types/interfaces';

export interface User {
  id: number;
  username: string;
  email: string;
  address: string;
  ordersIds: number[];
  rolesIds: number[];
}

export interface Role {
  id: number;
  name: string;
}

export interface UserWithRoles extends User {
  roles: Role[];
}

export interface UpdateRoleResponse {
  message: string;
}

export interface AddOrderStatusRequest {
  orderId: number;
  deliveryStatusId: number;
  date: string;
}

// Obtener todos los usuarios
export const getAllUsers = async (): Promise<User[]> => {
  try {
    const response = await axiosInstance.get('/api/admin/users');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

// Obtener todos los roles del sistema
export const getAllRoles = async (): Promise<Role[]> => {
  try {
    const response = await axiosInstance.get('/api/admin/roles');
    return response.data;
  } catch (error) {
    console.error('Error fetching roles:', error);
    throw error;
  }
};

// Asignar rol a usuario
export const updateUserRole = async (userId: number, roleId: number): Promise<UpdateRoleResponse> => {
  try {
    const response = await axiosInstance.put(`/api/admin/users/${userId}/role?roleId=${roleId}`);
    return response.data;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

export const addOrderStatus = async (orderStatusData: AddOrderStatusRequest): Promise<any> => {
  try {
    const response = await axiosInstance.post('/api/orders-status', orderStatusData);
    return response.data;
  } catch (error) {
    console.error('Error adding order status:', error);
    throw error;
  }
};

// Obtener usuarios con información de roles
export const getUsersWithRoles = async (): Promise<UserWithRoles[]> => {
  try {
    const [users, roles] = await Promise.all([getAllUsers(), getAllRoles()]);
    
    return users.map(user => ({
      ...user,
      roles: user.rolesIds.map(roleId => 
        roles.find(role => role.id === roleId) || { id: roleId, name: 'Rol desconocido' }
      )
    }));
  } catch (error) {
    console.error('Error fetching users with roles:', error);
    throw error;
  }
};

// Obtener estados de delivery disponibles
export const getAvailableDeliveryStatuses = async (): Promise<DeliveryStatusData[]> => {
  try {
    const response = await axiosInstance.get('/api/delivery-statuses');
    return response.data;
  } catch (error) {
    console.error('Error fetching delivery statuses:', error);
    throw error;
  }
};