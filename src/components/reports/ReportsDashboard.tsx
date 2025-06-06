import React, { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Button, Alert, Spinner } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { fetchSalesReport, fetchTopProducts, fetchCategoryTrends } from '../../store/slices/reportsSlice';
import { calculateTotalRevenue, calculateAverageOrderValue, getDateRange } from '../../services/reportsService';
import SalesChart from './charts/SalesChart';
import TopProductsChart from './charts/TopProductsChart';
import '../../styles/ExportReports.css';

const getDateRangeFrom2022 = () => {
  const endDate = new Date();
  const startDate = new Date('2022-01-01');
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  };
};

const ReportsDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { salesReport, topProducts, categoryTrends, loading, error } = useAppSelector(state => state.reports);
  const [dateRange, setDateRange] = useState(getDateRangeFrom2022()); // Desde 2022 por defecto

  const loadDashboardData = useCallback(async () => {
    try {
      await Promise.all([
        dispatch(fetchSalesReport(dateRange)),
        dispatch(fetchTopProducts(5)),
        dispatch(fetchCategoryTrends(dateRange))
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  }, [dispatch, dateRange]);
  
  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleDateRangeChange = (range: 'week' | 'month' | 'quarter' | 'year') => {
    const days = {
      week: 7,
      month: 30,
      quarter: 90,
      year: 365
    };
    setDateRange(getDateRange(days[range]));
  };

  // Add detailed debug logging first
  console.log('Sales Report Data:', salesReport);
  console.log('Sales Report Length:', salesReport?.length);
  console.log('First Sale Item:', salesReport?.[0]);

  // Add null checks and fallback values with inline calculations
  const totalRevenue = salesReport && salesReport.length > 0 
    ? calculateTotalRevenue(salesReport) || 
      // Fallback inline calculation
      salesReport.reduce((sum, sale) => {
        const amount = sale.totalAmount || sale.total || sale.revenue || 0;
        console.log('Sale amount:', amount, 'from sale:', sale);
        return sum + amount;
      }, 0)
    : 0;
  
  const averageOrderValue = salesReport && salesReport.length > 0 
    ? calculateAverageOrderValue(salesReport) || 
      // Fallback inline calculation
      (salesReport.reduce((sum, sale) => sum + (sale.totalAmount || sale.total || sale.revenue || 0), 0) / salesReport.length)
    : 0;
  
  const totalOrders = salesReport ? salesReport.length : 0;
  
  const topCategory = categoryTrends && categoryTrends.length > 0 
    ? categoryTrends.reduce((prev, current) => 
        (prev?.totalRevenue || 0) > (current?.totalRevenue || 0) ? prev : current
      )?.categoryName || 'N/A'
    : 'N/A';

  // Enhanced debug logging
  console.log('Calculated Total Revenue:', totalRevenue);
  console.log('Calculated Average Order Value:', averageOrderValue);
  console.log('Service function results:', {
    serviceRevenue: salesReport?.length > 0 ? calculateTotalRevenue(salesReport) : null,
    serviceAverage: salesReport?.length > 0 ? calculateAverageOrderValue(salesReport) : null
  });

  if (loading && (!salesReport || salesReport.length === 0)) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <Spinner animation="border" style={{ color: "#cc444b" }} />
        <span className="ms-2" style={{ color: "#cc444b" }}>Cargando reportes...</span>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {error && (
        <Alert variant="danger" dismissible className="mb-4">
          {error}
        </Alert>
      )}

      {/* Header con filtros de tiempo */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
          <i className="bi bi-graph-up me-2"></i>
          Dashboard de Reportes
        </h4>
        <div className="btn-group">
          <Button 
            variant="outline-secondary" 
            size="sm"
            onClick={() => handleDateRangeChange('week')}
            style={{ borderColor: "#cc444b", color: "#cc444b" }}
          >
            7 días
          </Button>
          <Button 
            variant="outline-secondary" 
            size="sm"
            onClick={() => handleDateRangeChange('month')}
            style={{ borderColor: "#cc444b", color: "#cc444b" }}
          >
            30 días
          </Button>
          <Button 
            variant="outline-secondary" 
            size="sm"
            onClick={() => handleDateRangeChange('quarter')}
            style={{ borderColor: "#cc444b", color: "#cc444b" }}
          >
            90 días
          </Button>
          <Button 
            variant="outline-secondary" 
            size="sm"
            onClick={() => handleDateRangeChange('year')}
            style={{ borderColor: "#cc444b", color: "#cc444b" }}
          >
            1 año
          </Button>
        </div>
      </div>

      {/* Cards de métricas principales */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body className="text-center">
              <div className="mb-2">
                <i className="bi bi-currency-dollar" style={{ fontSize: '2rem', color: '#28a745' }}></i>
              </div>
              <h5 style={{ color: "#cc444b", fontWeight: "600" }}>Ingresos Totales</h5>
              <h3 style={{ color: "#28a745", fontWeight: "800" }}>
                ${totalRevenue.toLocaleString()}
              </h3>
              <small className="text-muted">Últimos {dateRange.startDate} - {dateRange.endDate}</small>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body className="text-center">
              <div className="mb-2">
                <i className="bi bi-cart-check" style={{ fontSize: '2rem', color: '#007bff' }}></i>
              </div>
              <h5 style={{ color: "#cc444b", fontWeight: "600" }}>Total Órdenes</h5>
              <h3 style={{ color: "#007bff", fontWeight: "800" }}>
                {totalOrders.toLocaleString()}
              </h3>
              <small className="text-muted">Órdenes completadas</small>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body className="text-center">
              <div className="mb-2">
                <i className="bi bi-calculator" style={{ fontSize: '2rem', color: '#ffc107' }}></i>
              </div>
              <h5 style={{ color: "#cc444b", fontWeight: "600" }}>Valor Promedio</h5>
              <h3 style={{ color: "#ffc107", fontWeight: "800" }}>
                ${averageOrderValue.toLocaleString()}
              </h3>
              <small className="text-muted">Por orden</small>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body className="text-center">
              <div className="mb-2">
                <i className="bi bi-award" style={{ fontSize: '2rem', color: '#6f42c1' }}></i>
              </div>
              <h5 style={{ color: "#cc444b", fontWeight: "600" }}>Top Categoría</h5>
              <h3 style={{ color: "#6f42c1", fontWeight: "800" }}>
                {topCategory}
              </h3>
              <small className="text-muted">Más vendida</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Gráficos principales */}
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
              <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
                <i className="bi bi-graph-up me-2"></i>
                Ventas por Día
              </h6>
            </Card.Header>
            <Card.Body>
              <SalesChart salesData={salesReport} />
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
              <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
                <i className="bi bi-trophy me-2"></i>
                Top 5 Productos
              </h6>
            </Card.Header>
            <Card.Body>
              <TopProductsChart productsData={topProducts} />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ReportsDashboard;
