import axiosInstance from './axiosService';
import type { SalesReportDTO, ProductSalesReportDTO, CategoryTrendDTO } from '../types/interfaces';

// Update the interface names to match existing types
interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

interface ProductReportDTO {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  totalSold: number;
  revenue: number;
  availability: string;
}

interface ProductPerformanceDTO {
  productId: number;
  productName: string;
  categoryName: string;
  totalQuantitySold: number;
  totalRevenue: number;
  averageOrderValue: number;
  uniqueCustomers: number;
  stockLevel: number;
}

interface TrendReportDTO {
  period: string;
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  topCategory: string;
  growthRate: number;
}

interface TimePeriodSalesDTO {
  period: string;
  date: string;
  totalSales: number;
  totalOrders: number;
  uniqueCustomers: number;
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

// Utilidades para cálculos de reportes
export const calculateTotalRevenue = (salesData: SalesReportDTO[]): number => {
  return salesData.reduce((total, sale) => total + sale.totalAmount, 0);
};

export const calculateAverageOrderValue = (salesData: SalesReportDTO[]): number => {
  if (salesData.length === 0) return 0;
  return calculateTotalRevenue(salesData) / salesData.length;
};

export const groupSalesByDate = (salesData: SalesReportDTO[]): Record<string, number> => {
  return salesData.reduce((acc, sale) => {
    const date = sale.orderDate;
    acc[date] = (acc[date] || 0) + sale.totalAmount;
    return acc;
  }, {} as Record<string, number>);
};

export const getDateRange = (days: number) => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);
  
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
