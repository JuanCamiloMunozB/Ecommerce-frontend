import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { getSalesReport, getTopProducts, getLowProducts, getCategoryTrends } from '../../services/reportsService';
import type { SalesReportDTO, ProductSalesReportDTO, CategoryTrendDTO, TrendReportDTO, TimePeriodSalesDTO } from '../../types/interfaces';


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

// Update trends report to use real endpoint
export const fetchTrendReport = createAsyncThunk(
  'reports/fetchTrendReport',
  async ({ startDate, endDate }: { startDate: string; endDate: string }) => {
    // Use the existing category trends endpoint to calculate trend data
    const categoryData = await getCategoryTrends(startDate, endDate);
    
    // Transform category data into trend report format
    const totalSales = categoryData.reduce((sum, cat) => sum + (cat.totalRevenue || 0), 0);
    const totalItemsSold = categoryData.reduce((sum, cat) => sum + ((cat as any).totalSales || 0), 0);
    const topCategory = categoryData.length > 0 
      ? categoryData.reduce((prev, current) => (prev.totalRevenue || 0) > (current.totalRevenue || 0) ? prev : current).categoryName
      : 'N/A';
    
    return [{
      period: `${startDate} - ${endDate}`,
      totalSales,
      totalOrders: totalItemsSold, // Use totalSales from backend (number of items)
      averageOrderValue: totalItemsSold > 0 ? totalSales / totalItemsSold : 0,
      topCategory,
      growthRate: 0 // Will be calculated when we have historical data
    }];
  }
);

export const fetchTimePeriodSales = createAsyncThunk(
  'reports/fetchTimePeriodSales',
  async ({ dateRange, period }: { dateRange: { startDate: string; endDate: string }; period: 'daily' | 'weekly' | 'monthly' }) => {
    // Use the existing sales report endpoint to get time period data
    const salesData = await getSalesReport(dateRange.startDate, dateRange.endDate);
    
    // Group sales by the specified period
    const groupedSales = salesData.reduce((acc, sale) => {
      const date = new Date(sale.orderDate);
      let key: string;
      
      switch (period) {
        case 'weekly': {
          // Group by week (ISO week)
          const week = getISOWeek(date);
          key = `${date.getFullYear()}-W${week}`;
          break;
        }
        case 'monthly': {
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        }
        default: {
          // daily
          key = date.toISOString().split('T')[0];
          break;
        }
      }
      
      if (!acc[key]) {
        acc[key] = {
          period: period,
          date: key,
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
    
    // Convert to array format and calculate unique customers
    return Object.values(groupedSales).map(item => ({
      period: item.period,
      date: item.date,
      totalSales: item.totalSales,
      totalOrders: item.totalOrders,
      uniqueCustomers: item.uniqueCustomers.size
    }));
  }
);

// Helper function to get ISO week number
function getISOWeek(date: Date): number {
  const tempDate = new Date(date.getTime());
  tempDate.setHours(0, 0, 0, 0);
  tempDate.setDate(tempDate.getDate() + 3 - (tempDate.getDay() + 6) % 7);
  const week1 = new Date(tempDate.getFullYear(), 0, 4);
  return 1 + Math.round(((tempDate.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}

// Define the state interface
interface ReportsState {
  salesReport: SalesReportDTO[];
  topProducts: ProductSalesReportDTO[];
  lowProducts: ProductSalesReportDTO[];
  categoryTrends: CategoryTrendDTO[];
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
