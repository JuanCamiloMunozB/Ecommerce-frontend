import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Form, Row, Col, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { fetchTopProducts, fetchLowProducts } from '../../store/slices/reportsSlice';
import TopProductsChart from './charts/TopProductsChart';
import ExportButtons from './ExportButtons';

// Use the interface from the store/service
interface ProductReportData {
  productId: number;
  productName: string;
  categoryName: string;
  quantitySold: number;
  totalRevenue: number;
  imageUrl: string;
  currentPrice: number;
}

const ProductsReport: React.FC = () => {
  const dispatch = useAppDispatch();
  const { topProducts, lowProducts, loading, error } = useAppSelector(state => state.reports);
  const [sortBy, setSortBy] = useState<'revenue' | 'quantity' | 'price'>('revenue');
  const [filterCategory, setFilterCategory] = useState('');

  const loadProductsData = useCallback(async () => {
    try {
      await Promise.all([
        dispatch(fetchTopProducts(50)), // Get more products for better analysis
        dispatch(fetchLowProducts(20))
      ]);
    } catch (error) {
      console.error('Error loading products data:', error);
    }
  }, [dispatch]);

  useEffect(() => {
    loadProductsData();
  }, [loadProductsData]);

  const getRevenueStatusColor = (revenue: number) => {
    if (revenue > 1000000) return 'success';
    if (revenue > 500000) return 'info';
    if (revenue > 100000) return 'warning';
    return 'danger';
  };

  const getRevenueStatusText = (revenue: number) => {
    if (revenue > 1000000) return 'Excelente';
    if (revenue > 500000) return 'Bueno';
    if (revenue > 100000) return 'Regular';
    return 'Bajo';
  };

  // Combine and process products data with useMemo to prevent re-creation on every render
  const allProducts = React.useMemo(() => {
    return [...topProducts, ...lowProducts] as ProductReportData[];
  }, [topProducts, lowProducts]);
  
  const sortedProducts = React.useMemo(() => {
    if (!allProducts.length) return [];
    
    let filtered = [...allProducts];
    if (filterCategory) {
      filtered = allProducts.filter(product => 
        product.categoryName.toLowerCase().includes(filterCategory.toLowerCase())
      );
    }

    // Remove duplicates based on productId
    const uniqueProducts = filtered.filter((product, index, self) => 
      index === self.findIndex(p => p.productId === product.productId)
    );

    return uniqueProducts.sort((a, b) => {
      switch (sortBy) {
        case 'revenue':
          return b.totalRevenue - a.totalRevenue;
        case 'quantity':
          return b.quantitySold - a.quantitySold;
        case 'price':
          return b.currentPrice - a.currentPrice;
        default:
          return 0;
      }
    });
  }, [allProducts, sortBy, filterCategory]);

  if (loading && allProducts.length === 0) {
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
                <Form.Label>Ordenar por</Form.Label>
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'revenue' | 'quantity' | 'price')}
                >
                  <option value="revenue">Ingresos</option>
                  <option value="quantity">Cantidad vendida</option>
                  <option value="price">Precio</option>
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
            <Col md={3} className="d-flex align-items-end">
              <Button
                onClick={loadProductsData}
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
                {sortedProducts.reduce((sum, product) => sum + product.quantitySold, 0).toLocaleString()}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Ingresos Totales</h5>
              <h3 style={{ color: "#ffc107", fontWeight: "800" }}>
                ${sortedProducts.reduce((sum, product) => sum + product.totalRevenue, 0).toLocaleString()}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Precio Promedio</h5>
              <h3 style={{ color: "#dc3545", fontWeight: "800" }}>
                ${sortedProducts.length > 0 ? 
                  (sortedProducts.reduce((sum, product) => sum + product.currentPrice, 0) / sortedProducts.length).toFixed(0) : 
                  '0'}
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
            <TopProductsChart productsData={topProducts.slice(0, 10)} />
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
                  <th>Vendidos</th>
                  <th>Ingresos</th>
                  <th>Rendimiento</th>
                </tr>
              </thead>
              <tbody>
                {sortedProducts.map((product: ProductReportData) => (
                  <tr key={product.productId}>
                    <td className="fw-bold" style={{ color: "#cc444b" }}>
                      {product.productName}
                    </td>
                    <td>
                      <Badge bg="secondary" style={{ fontSize: '0.7rem' }}>
                        {product.categoryName}
                      </Badge>
                    </td>
                    <td>${product.currentPrice.toLocaleString()}</td>
                    <td className="fw-bold">{product.quantitySold.toLocaleString()}</td>
                    <td className="fw-bold" style={{ color: "#28a745" }}>
                      ${product.totalRevenue.toLocaleString()}
                    </td>
                    <td>
                      <Badge bg={getRevenueStatusColor(product.totalRevenue)}>
                        {getRevenueStatusText(product.totalRevenue)}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {sortedProducts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-5 text-muted">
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
