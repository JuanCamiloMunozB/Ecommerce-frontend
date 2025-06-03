import axiosInstance from './axiosService';

export interface Promotion {
  id: number;
  name: string;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
}

export interface UserPreference {
  userId: number;
  username: string;
  categoryIds: number[];
  categoryNames: string[];
}

export interface AppliedPromotion {
  promotionId: number;
  promotionName: string;
  categoryName: string;
  discountPercentage: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  affectedProductIds: number[];
}

export interface OrderSummary {
  subtotal: number;
  shippingCost: number;
  totalDiscounts: number;
  finalTotal: number;
  appliedPromotions: AppliedPromotion[];
  summary: string;
}

// Promociones
export const getAllPromotions = async (): Promise<Promotion[]> => {
  try {
    const response = await axiosInstance.get('/api/promotions');
    return response.data;
  } catch (error) {
    console.error('Error fetching promotions:', error);
    throw error;
  }
};

export const getActivePromotions = async (): Promise<Promotion[]> => {
  try {
    const response = await axiosInstance.get('/api/promotions/active');
    return response.data;
  } catch (error) {
    console.error('Error fetching active promotions:', error);
    throw error;
  }
};

export const getPromotionsByCategory = async (categoryId: number): Promise<Promotion[]> => {
  try {
    const response = await axiosInstance.get(`/api/promotions/category/${categoryId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching promotions by category:', error);
    throw error;
  }
}

export const getPersonalizedPromotions = async (): Promise<Promotion[]> => {
  try {
    const response = await axiosInstance.get('/api/promotions/personalized');
    return response.data;
  } catch (error) {
    console.error('Error fetching personalized promotions:', error);
    throw error;
  }
};

export const sendPersonalizedPromotions = async (): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.post('/api/promotions/send-personalized');
    return response.data;
  } catch (error) {
    console.error('Error sending personalized promotions:', error);
    throw error;
  }
};

export const createPromotion = async (promotion: Omit<Promotion, 'id'>): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.post('/api/promotions', promotion);
    return response.data;
  } catch (error) {
    console.error('Error creating promotion:', error);
    throw error;
  }
};

export const updatePromotion = async (id: number, promotion: Omit<Promotion, 'id'>): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.put(`/api/promotions/${id}`, promotion);
    return response.data;
  } catch (error) {
    console.error('Error updating promotion:', error);
    throw error;
  }
};

export const deletePromotion = async (id: number): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.delete(`/api/promotions/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting promotion:', error);
    throw error;
  }
};

// Preferencias de usuario
export const getUserPreferences = async (): Promise<UserPreference> => {
  try {
    const response = await axiosInstance.get('/api/promotions/preferences');
    return response.data;
  } catch (error) {
    console.error('Error fetching user preferences:', error);
    throw error;
  }
};

export const saveUserPreferences = async (categoryIds: number[]): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.post('/api/promotions/preferences', categoryIds);
    return response.data;
  } catch (error) {
    console.error('Error saving user preferences:', error);
    throw error;
  }
};

export const addCategoryPreference = async (categoryId: number): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.post(`/api/promotions/preferences/${categoryId}`);
    return response.data;
  } catch (error) {
    console.error('Error adding category preference:', error);
    throw error;
  }
};

export const removeCategoryPreference = async (categoryId: number): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.delete(`/api/promotions/preferences/${categoryId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing category preference:', error);
    throw error;
  }
};

// Preview de órdenes
export const calculateOrderSummary = async (products: any[], shippingOptionId?: number): Promise<OrderSummary> => {
  try {
    const params = shippingOptionId ? `?shippingOptionId=${shippingOptionId}` : '';
    const response = await axiosInstance.post(`/api/order-preview/calculate${params}`, products);
    return response.data;
  } catch (error) {
    console.error('Error calculating order summary:', error);
    throw error;
  }
};

export const getCartSummary = async (shippingOptionId?: number): Promise<OrderSummary> => {
  try {
    const params = shippingOptionId ? `?shippingOptionId=${shippingOptionId}` : '';
    const response = await axiosInstance.get(`/api/order-preview/cart-summary${params}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching cart summary:', error);
    throw error;
  }
};