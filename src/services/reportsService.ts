import axiosInstance from './axiosService';
import type { SalesReportDTO, ProductSalesReportDTO, CategoryTrendDTO, TrendReportDTO, TimePeriodSalesDTO, ProductReportDTO, ProductPerformanceDTO } from '../types/interfaces';

// Export types for external use
export type { SalesReportDTO, ProductSalesReportDTO, CategoryTrendDTO, TrendReportDTO, TimePeriodSalesDTO, ProductReportDTO, ProductPerformanceDTO } from '../types/interfaces';

// Update the interface names to match existing types
interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

// Reporte de ventas
export const getSalesReport = async (startDate: string, endDate: string): Promise<SalesReportDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/sales', {
      params: { startDate, endDate }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching sales report:', error);
    throw error;
  }
};

// Productos más vendidos
export const getTopProducts = async (limit: number = 10): Promise<ProductSalesReportDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/top-products', {
      params: { limit }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching top products:', error);
    throw error;
  }
};

// Productos menos vendidos
export const getLowProducts = async (limit: number = 10): Promise<ProductSalesReportDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/low-products', {
      params: { limit }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching low products:', error);
    throw error;
  }
};

// Tendencias por categoría
export const getCategoryTrends = async (startDate: string, endDate: string): Promise<CategoryTrendDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/trends', {
      params: { startDate, endDate }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching category trends:', error);
    throw error;
  }
};

// Add missing exports
export const getTrendReport = async (startDate: string, endDate: string): Promise<TrendReportDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/trends', {
      params: { startDate, endDate }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching trend report:', error);
    throw error;
  }
};

export const getTimePeriodSales = async (startDate: string, endDate: string, period: 'daily' | 'weekly' | 'monthly'): Promise<TimePeriodSalesDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/time-period-sales', {
      params: { startDate, endDate, period }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching time period sales:', error);
    throw error;
  }
};

// Helper functions for reports
export const calculateTotalRevenue = (salesData: SalesReportDTO[]): number => {
  return salesData.reduce((total, sale) => total + sale.totalSales, 0);
};

export const calculateAverageOrderValue = (salesData: SalesReportDTO[]): number => {
  if (salesData.length === 0) return 0;
  const totalRevenue = calculateTotalRevenue(salesData);
  const totalOrders = salesData.reduce((total, sale) => total + sale.totalOrders, 0);
  return totalOrders > 0 ? totalRevenue / totalOrders : 0;
};

export const getDateRange = (days: number): { startDate: string; endDate: string } => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  };
};

// Servicios para reportes de productos
export const fetchProductsReport = async (dateRange?: DateRangeFilter): Promise<ProductReportDTO[]> => {
  try {
    const params = dateRange ? {
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    } : {};
    
    const response = await axiosInstance.get('/api/reports/products', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching products report:', error);
    throw error;
  }
};

export const fetchProductPerformance = async (limit: number = 10): Promise<ProductPerformanceDTO[]> => {
  try {
    const response = await axiosInstance.get(`/api/reports/products/performance?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching product performance:', error);
    throw error;
  }
};

// Servicios para reportes de tendencias
export const fetchTrendReport = async (dateRange: DateRangeFilter): Promise<TrendReportDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/trends', {
      params: {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching trend report:', error);
    throw error;
  }
};

export const fetchTimePeriodSales = async (
  dateRange: DateRangeFilter, 
  period: 'daily' | 'weekly' | 'monthly' = 'daily'
): Promise<TimePeriodSalesDTO[]> => {
  try {
    const response = await axiosInstance.get('/api/reports/trends/time-period', {
      params: {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        period
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching time period sales:', error);
    throw error;
  }
};

// Funciones de utilidad para reportes
export const calculateProductProfitability = (products: ProductReportDTO[]): ProductReportDTO[] => {
  return products.map(product => ({
    ...product,
    profitability: product.revenue > 0 ? (product.revenue / product.totalSold) : 0
  }));
};

export const getTopPerformingProducts = (products: ProductPerformanceDTO[], limit: number = 5): ProductPerformanceDTO[] => {
  return products
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, limit);
};

export const calculateGrowthRate = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

// Add utility function for time period grouping
export const groupSalesByPeriod = (salesData: SalesReportDTO[], period: 'daily' | 'weekly' | 'monthly') => {
  return salesData.reduce((acc, sale) => {
    const date = new Date(sale.orderDate);
    let key: string;
    
    switch (period) {
      case 'weekly': {
        const week = getISOWeek(date);
        key = `${date.getFullYear()}-W${week}`;
        break;
      }
      case 'monthly': {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        break;
      }
      default: {
        key = date.toISOString().split('T')[0];
        break;
      }
    }
    
    if (!acc[key]) {
      acc[key] = {
        totalSales: 0,
        totalOrders: 0,
        uniqueCustomers: new Set<string>()
      };
    }
    
    acc[key].totalSales += sale.totalAmount;
    acc[key].totalOrders += 1;
    acc[key].uniqueCustomers.add(sale.customerEmail);
    
    return acc;
  }, {} as Record<string, any>);
};

function getISOWeek(date: Date): number {
  const tempDate = new Date(date.getTime());
  tempDate.setHours(0, 0, 0, 0);
  tempDate.setDate(tempDate.getDate() + 3 - (tempDate.getDay() + 6) % 7);
  const week1 = new Date(tempDate.getFullYear(), 0, 4);
  return 1 + Math.round(((tempDate.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}
