import React, { useState, useEffect } from 'react';
import { Card, Table, Form, Row, Col, Button, Alert, Badge } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { fetchSalesReport } from '../../store/slices/reportsSlice';
import SalesChart from './charts/SalesChart';
import ExportButtons from './ExportButtons';

interface SalesReportData {
  orderId: number;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  paymentMethod: string;
  shippingOption: string;
  deliveryStatus: string;
}

const getDateRangeFrom2022 = () => {
  const endDate = new Date();
  const startDate = new Date('2022-01-01');
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  };
};

const SalesReport: React.FC = () => {
  const dispatch = useAppDispatch();
  const { salesReport, error } = useAppSelector(state => state.reports);
  const [dateRange, setDateRange] = useState(getDateRangeFrom2022());
  const [filteredData, setFilteredData] = useState<SalesReportData[]>([]);
  const [filters, setFilters] = useState({
    customerName: '',
    paymentMethod: '',
    deliveryStatus: ''
  });

  useEffect(() => {
    dispatch(fetchSalesReport(dateRange));
  }, [dateRange, dispatch]);

  useEffect(() => {
    let filtered = salesReport as SalesReportData[];
    
    if (filters.customerName) {
      filtered = filtered.filter(sale => 
        sale.customerName.toLowerCase().includes(filters.customerName.toLowerCase())
      );
    }
    
    if (filters.paymentMethod) {
      filtered = filtered.filter(sale => 
        sale.paymentMethod.toLowerCase().includes(filters.paymentMethod.toLowerCase())
      );
    }
    
    if (filters.deliveryStatus) {
      filtered = filtered.filter(sale => 
        sale.deliveryStatus.toLowerCase().includes(filters.deliveryStatus.toLowerCase())
      );
    }
    
    setFilteredData(filtered);
  }, [salesReport, filters]);

  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const getStatusBadgeColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('entregado') || statusLower.includes('completado')) return 'success';
    if (statusLower.includes('proceso') || statusLower.includes('preparando')) return 'warning';
    if (statusLower.includes('cancelado')) return 'danger';
    return 'info';
  };

  const totalRevenue = filteredData.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const averageOrder = filteredData.length > 0 ? totalRevenue / filteredData.length : 0;

  return (
    <div className="container-fluid export-content" id="sales-report-content">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
          <i className="bi bi-graph-up me-2"></i>
          Reporte de Ventas Detallado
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
            data={filteredData}
            elementId="sales-report-content"
            filename={`reporte-ventas-${new Date().toISOString().split('T')[0]}`}
            title="Reporte de Ventas Detallado"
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
            Filtros de Búsqueda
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
            <Col md={2}>
              <Form.Group>
                <Form.Label>Cliente</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Buscar cliente..."
                  value={filters.customerName}
                  onChange={(e) => handleFilterChange('customerName', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Método de Pago</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Filtrar pago..."
                  value={filters.paymentMethod}
                  onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Estado</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Filtrar estado..."
                  value={filters.deliveryStatus}
                  onChange={(e) => handleFilterChange('deliveryStatus', e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Métricas resumen */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Total de Ventas</h5>
              <h3 style={{ color: "#28a745", fontWeight: "800" }}>
                ${totalRevenue.toLocaleString()}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Número de Órdenes</h5>
              <h3 style={{ color: "#007bff", fontWeight: "800" }}>
                {filteredData.length}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center h-100 shadow-sm" style={{ border: "1px solid #ffebec" }}>
            <Card.Body>
              <h5 style={{ color: "#cc444b" }}>Valor Promedio</h5>
              <h3 style={{ color: "#ffc107", fontWeight: "800" }}>
                ${averageOrder.toLocaleString()}
              </h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Gráfico */}
      <Card className="mb-4 shadow-sm" style={{ border: "1px solid #ffebec" }}>
        <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
          <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
            <i className="bi bi-graph-up me-2"></i>
            Tendencia de Ventas
          </h6>
        </Card.Header>
        <Card.Body style={{ height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ height: '100%', maxHeight: '600px', width: '100%' }}>
            <SalesChart salesData={filteredData} />
          </div>
        </Card.Body>
      </Card>

      {/* Tabla detallada */}
      <Card className="shadow-sm" style={{ border: "1px solid #ffebec" }}>
        <Card.Header style={{ backgroundColor: "#fff0f1", borderBottom: "1px solid #ffebec" }}>
          <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
            <i className="bi bi-table me-2"></i>
            Detalle de Ventas ({filteredData.length} registros)
          </h6>
        </Card.Header>
        <Card.Body className="p-0">
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            <Table striped hover responsive className="mb-0">
              <thead style={{ backgroundColor: "#fff0f1", position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  <th>Orden #</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Email</th>
                  <th>Total</th>
                  <th>Pago</th>
                  <th>Envío</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((sale: SalesReportData) => (
                  <tr key={sale.orderId}>
                    <td className="fw-bold" style={{ color: "#cc444b" }}>
                      #{sale.orderId}
                    </td>
                    <td>{new Date(sale.orderDate).toLocaleDateString()}</td>
                    <td>{sale.customerName}</td>
                    <td className="small text-muted">{sale.customerEmail}</td>
                    <td className="fw-bold" style={{ color: "#28a745" }}>
                      ${sale.totalAmount.toLocaleString()}
                    </td>
                    <td>{sale.paymentMethod}</td>
                    <td className="small">{sale.shippingOption}</td>
                    <td>
                      <Badge bg={getStatusBadgeColor(sale.deliveryStatus)}>
                        {sale.deliveryStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-5 text-muted">
                      <i className="bi bi-search fs-1 mb-3 d-block"></i>
                      No se encontraron ventas con los filtros aplicados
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

export default SalesReport;
