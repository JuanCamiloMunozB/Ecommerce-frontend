import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Row, Col, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { fetchTrendReport, fetchTimePeriodSales, fetchCategoryTrends } from '../../store/slices/reportsSlice';
import SalesChart from './charts/SalesChart';
import CategoryChart from './charts/CategoryChart';
import ExportButtons from './ExportButtons';

interface TrendReportData {
  period: string;
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  topCategory: string;
  growthRate: number;
}

interface TimePeriodSalesData {
  period: string;
  date: string;
  totalSales: number;
  totalOrders: number;
  uniqueCustomers: number;
}

interface CategoryTrendData {
  categoryId: number;
  categoryName: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  growthRate: number;
  marketShare: number;
}

const getDateRangeFrom2022 = () => {
  const endDate = new Date();
  const startDate = new Date('2022-01-01');
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  };
};

const TrendsReport: React.FC = () => {
  const dispatch = useAppDispatch();
  const { trendReport, timePeriodSales, categoryTrends, loading, error } = useAppSelector(state => state.reports);
  const [dateRange, setDateRange] = useState(getDateRangeFrom2022());
  const [timePeriod, setTimePeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const loadTrendsData = useCallback(async () => {
    try {
      await Promise.all([
        dispatch(fetchTrendReport({ startDate: dateRange.startDate, endDate: dateRange.endDate })),
        dispatch(fetchTimePeriodSales({ dateRange, period: timePeriod })),
        dispatch(fetchCategoryTrends({ startDate: dateRange.startDate, endDate: dateRange.endDate }))
      ]);
    } catch (error) {
      console.error('Error loading trends data:', error);
    }
  }, [dispatch, dateRange, timePeriod]);

  useEffect(() => {
    loadTrendsData();
  }, [loadTrendsData]);

  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const getGrowthBadgeColor = (growthRate: number | undefined) => {
    if (growthRate === undefined || growthRate === null || isNaN(growthRate)) {
      return 'secondary';
    }
    if (growthRate > 10) return 'success';
    if (growthRate > 0) return 'info';
    if (growthRate > -10) return 'warning';
    return 'danger';
  };

  const formatGrowthRate = (rate: number | undefined) => {
    if (rate === undefined || rate === null || isNaN(rate)) {
      return '0.0%';
    }
    const sign = rate > 0 ? '+' : '';
    return `${sign}${rate.toFixed(1)}%`;
  };

  // Update metrics calculation to handle real data from backend
  const totalSales = React.useMemo(() => {
    if (trendReport.length > 0) {
      return (trendReport as TrendReportData[])[0].totalSales || 0;
    }
    return (categoryTrends as CategoryTrendData[]).reduce((sum, trend) => sum + (trend.totalRevenue || 0), 0);
  }, [trendReport, categoryTrends]);

  const totalOrders = React.useMemo(() => {
    if (trendReport.length > 0) {
      return (trendReport as TrendReportData[])[0].totalOrders || 0;
    }
    // Use totalSales from backend which represents number of items sold
    return (categoryTrends as any[]).reduce((sum, trend) => sum + (trend.totalSales || 0), 0);
  }, [trendReport, categoryTrends]);

  const averageGrowthRate = React.useMemo(() => {
    if (categoryTrends.length > 0) {
      const validGrowthRates = (categoryTrends as CategoryTrendData[])
        .map(trend => trend.growthRate)
        .filter(rate => rate !== undefined && !isNaN(rate)) as number[];
      
      return validGrowthRates.length > 0 
        ? validGrowthRates.reduce((sum, rate) => sum + rate, 0) / validGrowthRates.length 
        : 0;
    }
    return 0;
  }, [categoryTrends]);

  // Calculate average order value correctly
  const averageOrderValue = React.useMemo(() => {
    if (totalOrders > 0) {
      return totalSales / totalOrders;
    }
    return 0;
  }, [totalSales, totalOrders]);

  if (loading && trendReport.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <Spinner animation="border" style={{ color: "#cc444b" }} />
        <span className="ms-2" style={{ color: "#cc444b" }}>Cargando análisis de tendencias...</span>
      </div>
    );
  }

  return (
    <div className="container-fluid export-content" id="trends-report-content">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
          <i className="bi bi-trending-up me-2"></i>
          Análisis de Tendencias
        </h4>
        <div className="d-flex gap-2 export-buttons no-print">
          <Button
            variant="outline-primary"
            onClick={() => window.print()}
            style={{ borderColor: "#cc444b", color: "#cc444b" }}
          >
            <i className="bi bi-printer me-2"></i>
            Imprimir Reporte
          </Button>
          <ExportButtons
            data={{
              trendReport: trendReport,
              categoryTrends: categoryTrends,
              timePeriodSales: timePeriodSales,
              summary: {
                totalSales,
                totalOrders,
                averageGrowthRate
              }
            }}
            elementId="trends-report-content"
            filename={`analisis-tendencias-${new Date().toISOString().split('T')[0]}`}
            title="Análisis de Tendencias"
            showCSV={false}
          />
        </div>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {/* Filtros */}
      <Card className="mb-4 shadow-sm" style={{ border: "1px solid #ffebec" }}>
        <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
          <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
            <i className="bi bi-funnel me-2"></i>
            Configuración de Análisis
          </h6>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Fecha Inicio</Form.Label>
                <Form.Control
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => handleDateChange('startDate', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Fecha Fin</Form.Label>
                <Form.Control
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => handleDateChange('endDate', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Período de Análisis</Form.Label>
                <Form.Select
                  value={timePeriod}
                  onChange={(e) => setTimePeriod(e.target.value as 'daily' | 'weekly' | 'monthly')}
                >
                  <option value="daily">Diario</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensual</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <Button
                onClick={loadTrendsData}
                style={{
                  backgroundColor: "#cc444b",
                  borderColor: "#cc444b",
                  width: "100%"
                }}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>
                Actualizar
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Métricas resumen */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <div className="mb-2">
                <i className="bi bi-graph-up" style={{ fontSize: '2rem', color: '#28a745' }}></i>
              </div>
              <h5 style={{ color: "#cc444b" }}>Ingresos Totales</h5>
              <h3 style={{ color: "#28a745", fontWeight: "800" }}>
                ${totalSales.toLocaleString()}
              </h3>
              <Badge bg={getGrowthBadgeColor(averageGrowthRate)}>
                {formatGrowthRate(averageGrowthRate)}
              </Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <div className="mb-2">
                <i className="bi bi-cart-check" style={{ fontSize: '2rem', color: '#007bff' }}></i>
              </div>
              <h5 style={{ color: "#cc444b" }}>Productos Vendidos</h5>
              <h3 style={{ color: "#007bff", fontWeight: "800" }}>
                {totalOrders.toLocaleString()}
              </h3>
              <small className="text-muted">Unidades totales</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <div className="mb-2">
                <i className="bi bi-calculator" style={{ fontSize: '2rem', color: '#ffc107' }}></i>
              </div>
              <h5 style={{ color: "#cc444b" }}>Valor Promedio</h5>
              <h3 style={{ color: "#ffc107", fontWeight: "800" }}>
                ${averageOrderValue.toLocaleString()}
              </h3>
              <small className="text-muted">Por producto</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <div className="mb-2">
                <i className="bi bi-trophy" style={{ fontSize: '2rem', color: '#6f42c1' }}></i>
              </div>
              <h5 style={{ color: "#cc444b" }}>Categoría Líder</h5>
              <h3 style={{ color: "#6f42c1", fontWeight: "800" }}>
                {categoryTrends.length > 0 
                  ? (categoryTrends as any[]).reduce((prev, current) => 
                      (prev.totalRevenue || 0) > (current.totalRevenue || 0) ? prev : current
                    ).categoryName
                  : trendReport.length > 0 
                    ? (trendReport as TrendReportData[])[0].topCategory
                    : 'N/A'
                }
              </h3>
              <small className="text-muted">Más vendida</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Gráficos */}
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
              <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
                <i className="bi bi-graph-up me-2"></i>
                Tendencia de Ventas ({timePeriod === 'daily' ? 'Diaria' : timePeriod === 'weekly' ? 'Semanal' : 'Mensual'})
              </h6>
            </Card.Header>
            <Card.Body>
              {timePeriodSales.length > 0 ? (
                <SalesChart salesData={(timePeriodSales as TimePeriodSalesData[]).map(item => ({
                  orderId: 0,
                  orderDate: item.date,
                  customerName: '',
                  customerEmail: '',
                  totalAmount: item.totalSales,
                  paymentMethod: '',
                  shippingOption: '',
                  deliveryStatus: ''
                }))} />
              ) : (
                <div className="d-flex justify-content-center align-items-center" style={{ height: '300px' }}>
                  <div className="text-center text-muted">
                    <i className="bi bi-graph-up fs-1 mb-3 d-block"></i>
                    <p>No hay datos de ventas para el período seleccionado</p>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          <Card className="h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
              <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
                <i className="bi bi-pie-chart me-2"></i>
                Distribución por Categorías
              </h6>
            </Card.Header>
            <Card.Body>
              {categoryTrends.length > 0 ? (
                <CategoryChart categoriesData={categoryTrends} />
              ) : (
                <div className="d-flex justify-content-center align-items-center" style={{ height: '300px' }}>
                  <div className="text-center text-muted">
                    <i className="bi bi-pie-chart fs-1 mb-3 d-block"></i>
                    <p>No hay datos de categorías para mostrar</p>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TrendsReport;
