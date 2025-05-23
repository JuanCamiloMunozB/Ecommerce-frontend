import axiosInstance from './axiosService';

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
