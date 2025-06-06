import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { getSalesReport, getTopProducts, getLowProducts, getCategoryTrends } from '../../services/reportsService';
import type { SalesReportDTO, ProductSalesReportDTO, CategoryTrendDTO } from '../../types/interfaces';


// Async thunks
export const fetchSalesReport = createAsyncThunk(
  'reports/fetchSalesReport',
  async ({ startDate, endDate }: { startDate: string; endDate: string }) => {
    return await getSalesReport(startDate, endDate);
  }
);

export const fetchTopProducts = createAsyncThunk(
  'reports/fetchTopProducts',
  async (limit: number = 10) => {
    return await getTopProducts(limit);
  }
);

export const fetchLowProducts = createAsyncThunk(
  'reports/fetchLowProducts',
  async (limit: number = 10) => {
    return await getLowProducts(limit);
  }
);

export const fetchCategoryTrends = createAsyncThunk(
  'reports/fetchCategoryTrends',
  async ({ startDate, endDate }: { startDate: string; endDate: string }) => {
    return await getCategoryTrends(startDate, endDate);
  }
);

// New async thunks for products report
export const fetchProductsReport = createAsyncThunk(
  'reports/fetchProductsReport',
  async () => {
    // Temporary mock data until backend is implemented
    return [
      {
        id: 1,
        name: 'Producto Demo 1',
        category: 'Categoría A',
        price: 25000,
        stock: 45,
        totalSold: 120,
        revenue: 3000000,
        availability: 'Disponible'
      },
      {
        id: 2,
        name: 'Producto Demo 2',
        category: 'Categoría B',
        price: 15000,
        stock: 8,
        totalSold: 85,
        revenue: 1275000,
        availability: 'Disponible'
      }
    ];
  }
);

export const fetchProductPerformance = createAsyncThunk(
  'reports/fetchProductPerformance',
  async () => {
    // Temporary mock data until backend is implemented
    return [
      {
        productId: 1,
        productName: 'Producto Top 1',
        categoryName: 'Categoría A',
        totalQuantitySold: 150,
        totalRevenue: 3750000,
        averageOrderValue: 25000,
        uniqueCustomers: 95,
        stockLevel: 30
      },
      {
        productId: 2,
        productName: 'Producto Top 2',
        categoryName: 'Categoría B',
        totalQuantitySold: 120,
        totalRevenue: 1800000,
        averageOrderValue: 15000,
        uniqueCustomers: 78,
        stockLevel: 15
      }
    ];
  }
);

// New async thunks for trends report
export const fetchTrendReport = createAsyncThunk(
  'reports/fetchTrendReport',
  async () => {
    // Temporary mock data until backend is implemented
    return [
      {
        period: '2024-01',
        totalSales: 5500000,
        totalOrders: 280,
        averageOrderValue: 19642,
        topCategory: 'Categoría A',
        growthRate: 15.2
      },
      {
        period: '2024-02',
        totalSales: 6200000,
        totalOrders: 310,
        averageOrderValue: 20000,
        topCategory: 'Categoría A',
        growthRate: 12.7
      }
    ];
  }
);

export const fetchTimePeriodSales = createAsyncThunk(
  'reports/fetchTimePeriodSales',
  async ({ period }: { dateRange: { startDate: string; endDate: string }; period: 'daily' | 'weekly' | 'monthly' }) => {
    // Temporary mock data until backend is implemented
    return [
      {
        period: period,
        date: '2024-01-01',
        totalSales: 180000,
        totalOrders: 12,
        uniqueCustomers: 10
      },
      {
        period: period,
        date: '2024-01-02',
        totalSales: 220000,
        totalOrders: 15,
        uniqueCustomers: 13
      }
    ];
  }
);

// Define interfaces for the new report types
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

// Define the state interface
interface ReportsState {
  salesReport: SalesReportDTO[];
  topProducts: ProductSalesReportDTO[];
  lowProducts: ProductSalesReportDTO[];
  categoryTrends: CategoryTrendDTO[];
  productsReport: ProductReportDTO[];
  productPerformance: ProductPerformanceDTO[];
  trendReport: TrendReportDTO[];
  timePeriodSales: TimePeriodSalesDTO[];
  loading: boolean;
  error: string | null;
}

const initialState: ReportsState = {
  salesReport: [],
  topProducts: [],
  lowProducts: [],
  categoryTrends: [],
  productsReport: [],
  productPerformance: [],
  trendReport: [],
  timePeriodSales: [],
  loading: false,
  error: null,
};

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearReportsData: (state) => {
      state.salesReport = [];
      state.topProducts = [];
      state.lowProducts = [];
      state.categoryTrends = [];
      state.productsReport = [];
      state.productPerformance = [];
      state.trendReport = [];
      state.timePeriodSales = [];
      state.error = null;
    },
    clearReportsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Sales Report
    builder
      .addCase(fetchSalesReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalesReport.fulfilled, (state, action: PayloadAction<SalesReportDTO[]>) => {
        state.loading = false;
        state.salesReport = action.payload;
      })
      .addCase(fetchSalesReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar el reporte de ventas';
      })
      // Top Products
      .addCase(fetchTopProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTopProducts.fulfilled, (state, action: PayloadAction<ProductSalesReportDTO[]>) => {
        state.loading = false;
        state.topProducts = action.payload;
      })
      .addCase(fetchTopProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar productos más vendidos';
      })
      // Low Products
      .addCase(fetchLowProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLowProducts.fulfilled, (state, action: PayloadAction<ProductSalesReportDTO[]>) => {
        state.loading = false;
        state.lowProducts = action.payload;
      })
      .addCase(fetchLowProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar productos menos vendidos';
      })
      // Category Trends
      .addCase(fetchCategoryTrends.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryTrends.fulfilled, (state, action: PayloadAction<CategoryTrendDTO[]>) => {
        state.loading = false;
        state.categoryTrends = action.payload;
      })
      .addCase(fetchCategoryTrends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar tendencias por categoría';
      })
      // Products Report cases
      .addCase(fetchProductsReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsReport.fulfilled, (state, action) => {
        state.loading = false;
        state.productsReport = action.payload;
      })
      .addCase(fetchProductsReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar el reporte de productos';
      })
      // Product Performance cases
      .addCase(fetchProductPerformance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductPerformance.fulfilled, (state, action) => {
        state.loading = false;
        state.productPerformance = action.payload;
      })
      .addCase(fetchProductPerformance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar el rendimiento de productos';
      })
      // Trend Report cases
      .addCase(fetchTrendReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTrendReport.fulfilled, (state, action) => {
        state.loading = false;
        state.trendReport = action.payload;
      })
      .addCase(fetchTrendReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar el reporte de tendencias';
      })
      // Time Period Sales cases
      .addCase(fetchTimePeriodSales.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTimePeriodSales.fulfilled, (state, action) => {
        state.loading = false;
        state.timePeriodSales = action.payload;
      })
      .addCase(fetchTimePeriodSales.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar las ventas por período';
      });
  },
});

export const { clearReportsData, clearReportsError } = reportsSlice.actions;
export default reportsSlice.reducer;
