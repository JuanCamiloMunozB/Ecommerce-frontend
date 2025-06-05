import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Form, Row, Col, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { fetchProductsReport, fetchProductPerformance } from '../../store/slices/reportsSlice';
import ProductsChart from './charts/ProductsChart';
import ExportButtons from './ExportButtons';

interface ProductReportData {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  totalSold: number;
  revenue: number;
  availability: string;
}

const getDateRangeFrom2022 = () => {
  const endDate = new Date();
  const startDate = new Date('2022-01-01');
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  };
};

const ProductsReport: React.FC = () => {
  const dispatch = useAppDispatch();
  const { productsReport, productPerformance, loading, error } = useAppSelector(state => state.reports);
  const [dateRange, setDateRange] = useState(getDateRangeFrom2022());
  const [sortBy, setSortBy] = useState<'revenue' | 'quantity' | 'stock'>('revenue');
  const [filterCategory, setFilterCategory] = useState('');

  const loadProductsData = useCallback(async () => {
    try {
      await Promise.all([
        dispatch(fetchProductsReport()),
        dispatch(fetchProductPerformance())
      ]);
    } catch (error) {
      console.error('Error loading products data:', error);
    }
  }, [dispatch]);

  useEffect(() => {
    loadProductsData();
  }, [loadProductsData]);

  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const getStockStatusColor = (stock: number) => {
    if (stock === 0) return 'danger';
    if (stock < 10) return 'warning';
    if (stock < 50) return 'info';
    return 'success';
  };

  const getStockStatusText = (stock: number) => {
    if (stock === 0) return 'Agotado';
    if (stock < 10) return 'Bajo stock';
    if (stock < 50) return 'Stock medio';
    return 'Stock alto';
  };

  const sortedProducts = React.useMemo(() => {
    if (!productsReport.length) return [];
    
    let filtered = [...productsReport] as ProductReportData[];
    if (filterCategory) {
      filtered = (productsReport as ProductReportData[]).filter(product => 
        product.category.toLowerCase().includes(filterCategory.toLowerCase())
      );
    }

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'revenue':
          return b.revenue - a.revenue;
        case 'quantity':
          return b.totalSold - a.totalSold;
        case 'stock':
          return b.stock - a.stock;
        default:
          return 0;
      }
    });
  }, [productsReport, sortBy, filterCategory]);

  if (loading && productsReport.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <Spinner animation="border" style={{ color: "#cc444b" }} />
        <span className="ms-2" style={{ color: "#cc444b" }}>Cargando reporte de productos...</span>
      </div>
    );
  }

  return (
    <div className="container-fluid export-content" id="products-report-content">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
          <i className="bi bi-box-seam me-2"></i>
          Reporte de Productos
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
            data={sortedProducts}
            elementId="products-report-content"
            filename={`reporte-productos-${new Date().toISOString().split('T')[0]}`}
            title="Reporte de Productos"
            showCSV={true}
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
            Filtros y Configuración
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
                <Form.Label>Ordenar por</Form.Label>
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'revenue' | 'quantity' | 'stock')}
                >
                  <option value="revenue">Ingresos</option>
                  <option value="quantity">Cantidad vendida</option>
                  <option value="stock">Stock disponible</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Filtrar por categoría</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Buscar categoría..."
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Métricas resumen */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Total Productos</h5>
              <h3 style={{ color: "#007bff", fontWeight: "800" }}>
                {sortedProducts.length}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Productos Vendidos</h5>
              <h3 style={{ color: "#28a745", fontWeight: "800" }}>
                {sortedProducts.reduce((sum, product) => sum + product.totalSold, 0).toLocaleString()}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Ingresos Totales</h5>
              <h3 style={{ color: "#ffc107", fontWeight: "800" }}>
                ${sortedProducts.reduce((sum, product) => sum + product.revenue, 0).toLocaleString()}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Stock Bajo</h5>
              <h3 style={{ color: "#dc3545", fontWeight: "800" }}>
                {sortedProducts.filter(product => product.stock < 10).length}
              </h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Gráfico de productos */}
      <Card className="mb-4 shadow-sm" style={{ border: "1px solid #ffebec" }}>
        <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
          <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
            <i className="bi bi-bar-chart me-2"></i>
            Top Productos por Rendimiento
          </h6>
        </Card.Header>
        <Card.Body style={{ height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ height: '100%', maxHeight: '600px', width: '100%' }}>
            <ProductsChart productsData={productPerformance} />
          </div>
        </Card.Body>
      </Card>

      {/* Tabla detallada */}
      <Card className="shadow-sm" style={{ border: "1px solid #ffebec" }}>
        <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
          <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
            <i className="bi bi-table me-2"></i>
            Detalle de Productos ({sortedProducts.length} productos)
          </h6>
        </Card.Header>
        <Card.Body className="p-0">
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            <Table striped hover responsive className="mb-0">
              <thead style={{ backgroundColor: "#fff0f1", position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Vendidos</th>
                  <th>Ingresos</th>
                  <th>Estado</th>
                  <th>Disponibilidad</th>
                </tr>
              </thead>
              <tbody>
                {sortedProducts.map((product: ProductReportData) => (
                  <tr key={product.id}>
                    <td className="fw-bold" style={{ color: "#cc444b" }}>
                      {product.name}
                    </td>
                    <td>
                      <Badge bg="secondary" style={{ fontSize: '0.7rem' }}>
                        {product.category}
                      </Badge>
                    </td>
                    <td>${product.price.toLocaleString()}</td>
                    <td>
                      <Badge bg={getStockStatusColor(product.stock)}>
                        {product.stock}
                      </Badge>
                    </td>
                    <td className="fw-bold">{product.totalSold.toLocaleString()}</td>
                    <td className="fw-bold" style={{ color: "#28a745" }}>
                      ${product.revenue.toLocaleString()}
                    </td>
                    <td>
                      <Badge bg={getStockStatusColor(product.stock)}>
                        {getStockStatusText(product.stock)}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={product.availability === 'Disponible' ? 'success' : 'warning'}>
                        {product.availability}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {sortedProducts.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-5 text-muted">
                      <i className="bi bi-box fs-1 mb-3 d-block"></i>
                      No se encontraron productos con los filtros aplicados
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default ProductsReport;
