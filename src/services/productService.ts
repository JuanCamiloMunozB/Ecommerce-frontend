import axiosInstance from './axiosService';
import type { Product } from '../types/interfaces';

export const getCategories = async () => {
  const res = await axiosInstance.get('/api/categories');
  return res.data;
};

export const getAvailabilities = async () => {
  const res = await axiosInstance.get('/api/availabilities');
  return res.data;
};

export const getFilteredProducts = async (filters: {
  categoryId?: number;
  availabilityId?: number;
  minPrice?: number;
  maxPrice?: number;
  name?: string;
}) => {
  const params = new URLSearchParams();

  if (filters.categoryId) params.append('categoryId', filters.categoryId.toString());
  if (filters.availabilityId) params.append('availabilityId', filters.availabilityId.toString());
  if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());

  const res = await axiosInstance.get(`/api/products/filter?${params.toString()}`);
  return res.data;
};

export interface ProductData {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  categoryId: number;
  availabilityId: number;
}

export const createProduct = async (productData: ProductData) => {
  try {
    const response = await axiosInstance.post('api/products', productData);
    return response.data;
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
};

export const updateProduct = async (id: number, productData: ProductData) => {
  try {
    const response = await axiosInstance.put(`api/products/${id}`, productData);
    return response.data;
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

export const deleteProduct = async (id: number) => {
  try {
    const response = await axiosInstance.delete(`api/products/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

export const getProductById = async (id: number): Promise<Product> => {
  try {
    const response = await axiosInstance.get<Product>(`/api/products/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching product with ID ${id}:`, error);
    throw error;
  }
};

export const uploadProductImage = async (file: File): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosInstance.post('/api/products/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.imageUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};
