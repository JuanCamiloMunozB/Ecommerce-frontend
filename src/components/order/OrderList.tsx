import React, { useEffect, useState } from 'react';
import { Card, Alert, Badge, Row, Col, Button, Collapse } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { fetchUserOrders, clearOrderError } from '../../store/slices/orderSlice';
import type { OrderWithStatus } from '../../types/interfaces';

const OrdersList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { orders, loading, error } = useAppSelector(state => state.orders);
  const { profile } = useAppSelector(state => state.user);
  const [expandedOrders, setExpandedOrders] = useState<number[]>([]);

  useEffect(() => {
    if (profile?.id) {
      dispatch(fetchUserOrders(profile.id));
    }
  }, [dispatch, profile?.id]);

  // Debug: Log orders structure when they change
  useEffect(() => {
    if (orders.length > 0) {
      console.log('Orders data structure:', orders);
      orders.forEach(order => {
        console.log(`Order ${order.id}:`, {
          statusHistory: order.statusHistory,
          currentStatus: order.currentStatus,
          appliedPromotions: order.appliedPromotions
        });
      });
    }
  }, [orders]);

  const handleRetry = () => {
    if (profile?.id) {
      dispatch(clearOrderError());
      dispatch(fetchUserOrders(profile.id));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (statusName?: string) => {
    if (!statusName) return 'secondary';
    
    const name = statusName.toLowerCase();
    if (name.includes('pendiente')) return 'warning';
    if (name.includes('confirmado') || name.includes('procesando')) return 'info';
    if (name.includes('enviado') || name.includes('en camino')) return 'primary';
    if (name.includes('entregado') || name.includes('completado')) return 'success';
    if (name.includes('cancelado')) return 'danger';
    return 'secondary';
  };

  const toggleOrderExpansion = (orderId: number) => {
    setExpandedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };
  // Función para verificar si hay descuentos
  const hasDiscounts = (order: OrderWithStatus) => {
    return (order.discountAmount && order.discountAmount > 0) || 
           (order.appliedPromotions && order.appliedPromotions.length > 0);
  };

  // Función para obtener el precio original si hay descuento
  const getOriginalPrice = (order: OrderWithStatus) => {
    if (order.subtotalBeforeDiscount && order.subtotalBeforeDiscount > order.totalPrice) {
      return order.subtotalBeforeDiscount;
    }
    return null;
  };

  if (!profile) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-person-x fs-1 text-muted"></i>
        <p className="mt-3">No se pudo cargar la información del usuario</p>
        <p className="text-muted">Por favor, inicia sesión nuevamente.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: "#cc444b" }} role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando tus órdenes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <div className="d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <Button 
            variant="outline-danger" 
            size="sm" 
            onClick={handleRetry}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Reintentar
          </Button>
        </div>
      </Alert>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-bag-x fs-1 text-muted"></i>
        <p className="mt-3">Tu historial de órdenes está vacío</p>
        <p className="text-muted">Tus órdenes aparecerán aquí después de realizar compras.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Historial de órdenes</h5>
        <Button 
          variant="outline-secondary" 
          size="sm"
          onClick={handleRetry}
        >
          <i className="bi bi-arrow-clockwise me-1"></i>
          Actualizar
        </Button>
      </div>

      {/* Header de la tabla */}
      <Card className="mb-3 shadow-sm" style={{ border: "2px solid #dee2e6" }}>
        <Card.Header 
          className="bg-light" 
          style={{ 
            borderBottom: "2px solid #dee2e6",
            backgroundColor: "#f8f9fa !important"
          }}
        >
          <Row className="fw-bold text-muted">
            <Col xs={2} className="border-end border-2">
              <small>ORDEN</small>
            </Col>
            <Col xs={2} className="border-end border-2">
              <small>FECHA</small>
            </Col>
            <Col xs={2} className="border-end border-2">
              <small>ESTADO</small>
            </Col>
            <Col xs={2} className="border-end border-2">
              <small>TOTAL</small>
            </Col>
            <Col xs={2} className="border-end border-2">
              <small>DESCUENTOS</small>
            </Col>
            <Col xs={1} className="border-end border-2">
              <small>PRODUCTOS</small>
            </Col>
            <Col xs={1}>
              <small>DETALLES</small>
            </Col>
          </Row>
        </Card.Header>
      </Card>
      
      <div className="orders-list">
        {orders.map((order) => (
          <Card 
            key={order.id} 
            className="mb-3 shadow-sm" 
            style={{ border: "2px solid #dee2e6" }}
          >
            <Card.Body className="py-3" style={{ borderBottom: expandedOrders.includes(order.id) ? "2px solid #dee2e6" : "none" }}>
              <Row className="align-items-center">
                <Col xs={2} className="border-end border-2" style={{ paddingRight: "15px" }}>
                  <strong className="text-dark">#{order.id}</strong>
                </Col>
                <Col xs={2} className="border-end border-2" style={{ paddingRight: "15px" }}>
                  <span className="text-dark">{formatDate(order.orderDate)}</span>
                </Col>
                <Col xs={2} className="border-end border-2" style={{ paddingRight: "15px" }}>
                  <Badge bg={getStatusColor(order.currentStatus?.name)}>
                    {order.currentStatus?.name || 'Sin estado'}
                  </Badge>
                </Col>
                <Col xs={2} className="border-end border-2" style={{ paddingRight: "15px" }}>
                  <div className="d-flex flex-column">
                    <span className="fw-bold" style={{ color: "#cc444b" }}>
                      ${order.totalPrice.toLocaleString()}
                    </span>
                    {getOriginalPrice(order) && (
                      <small className="text-muted text-decoration-line-through">
                        ${getOriginalPrice(order)?.toLocaleString()}
                      </small>
                    )}
                  </div>
                </Col>                <Col xs={2} className="border-end border-2" style={{ paddingRight: "15px" }}>
                  {hasDiscounts(order) ? (
                    <div className="d-flex flex-column">
                      {order.discountAmount && order.discountAmount > 0 && (
                        <Badge bg="success" className="mb-1" style={{ fontSize: '0.7rem' }}>
                          <i className="bi bi-tag-fill me-1"></i>
                          -${order.discountAmount.toLocaleString()}
                        </Badge>
                      )}
                      {order.discountPercentage && order.discountPercentage > 0 && (
                        <small className="text-success">
                          -{order.discountPercentage}%
                        </small>
                      )}
                      {order.appliedPromotions && order.appliedPromotions.length > 0 && (
                        <small className="text-success" style={{ fontSize: '0.7rem' }}>
                          {order.appliedPromotions.length} promoción{order.appliedPromotions.length !== 1 ? 'es' : ''}
                        </small>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted small">
                      Sin descuentos
                    </span>
                  )}
                </Col>
                <Col xs={1} className="border-end border-2" style={{ paddingRight: "15px" }}>
                  <span className="text-muted">
                    {order.products.length}
                  </span>
                </Col>
                <Col xs={1}>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => toggleOrderExpansion(order.id)}
                    style={{ border: "1px solid #6c757d" }}
                  >
                    <i className={`bi bi-chevron-${expandedOrders.includes(order.id) ? 'up' : 'down'}`}></i>
                  </Button>
                </Col>
              </Row>

              {/* Sección expandible */}
              <Collapse in={expandedOrders.includes(order.id)}>
                <div>
                  <hr className="my-3" style={{ border: "1px solid #dee2e6" }} />
                  <Row>
                    {/* Productos */}
                    <Col md={hasDiscounts(order) ? 4 : 6}>
                      <Card className="h-100" style={{ border: "2px solid #dee2e6" }}>
                        <Card.Header 
                          className="bg-light py-2"
                          style={{ borderBottom: "2px solid #dee2e6" }}
                        >
                          <h6 className="mb-0 text-muted">
                            <i className="bi bi-box me-2"></i>
                            Productos ({order.products.length})
                          </h6>
                        </Card.Header>
                        <Card.Body className="py-2">
                          {order.products.map((product, index) => (
                            <Row 
                              key={`${order.id}-${product.id}-${index}`} 
                              className="align-items-center py-2"
                              style={{ 
                                borderBottom: index < order.products.length - 1 ? "1px solid #dee2e6" : "none"
                              }}
                            >
                              <Col xs={8}>
                                <div className="d-flex flex-column">
                                  <span className="text-dark small fw-bold">
                                    {product.name || `Producto #${product.id}`}
                                  </span>
                                  {product.price && (
                                    <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                                      ${product.price.toLocaleString()} c/u
                                    </span>
                                  )}
                                </div>
                              </Col>
                              <Col xs={4} className="text-end">
                                <span className="text-muted small fw-bold">
                                  x{product.quantity}
                                </span>
                              </Col>
                            </Row>
                          ))}
                        </Card.Body>
                      </Card>
                    </Col>

                    {/* Promociones aplicadas - Solo si hay descuentos */}
                    {hasDiscounts(order) && (
                      <Col md={4}>
                        <Card className="h-100" style={{ border: "2px solid #dee2e6" }}>
                          <Card.Header 
                            className="bg-light py-2"
                            style={{ borderBottom: "2px solid #dee2e6" }}
                          >
                            <h6 className="mb-0 text-muted">
                              <i className="bi bi-tag-fill me-2"></i>
                              Descuentos aplicados
                            </h6>
                          </Card.Header>                          <Card.Body className="py-2">
                            {order.appliedPromotions && order.appliedPromotions.length > 0 ? (
                              <>
                                {order.appliedPromotions.map((promotion, index: number) => (
                                  <div 
                                    key={`${order.id}-promo-${index}`}
                                    className="py-2"
                                    style={{ 
                                      borderBottom: index < order.appliedPromotions!.length - 1 ? "1px solid #dee2e6" : "none"
                                    }}
                                  >
                                    <div className="d-flex justify-content-between align-items-start mb-1">
                                      <span className="text-dark small fw-bold">
                                        {promotion.promotionName || promotion.name}
                                      </span>
                                      <Badge bg="success" style={{ fontSize: '0.7rem' }}>
                                        -{promotion.discountPercentage}%
                                      </Badge>
                                    </div>
                                    <div className="small text-muted mb-1">
                                      Categoría: {promotion.categoryName}
                                    </div>                                    <div className="d-flex justify-content-between small">
                                      <span className="text-muted">Monto original:</span>
                                      <span>${promotion.originalAmount?.toLocaleString() || 'N/A'}</span>
                                    </div>
                                    <div className="d-flex justify-content-between small">
                                      <span className="text-success fw-bold">Descuento:</span>
                                      <span className="text-success fw-bold">-${promotion.discountAmount?.toLocaleString() || 'N/A'}</span>
                                    </div>
                                    <div className="d-flex justify-content-between small">
                                      <span className="text-dark">Monto final:</span>
                                      <span className="fw-bold">${promotion.finalAmount?.toLocaleString() || 'N/A'}</span>
                                    </div>
                                    {promotion.affectedProductIds && promotion.affectedProductIds.length > 0 && (
                                      <div className="small text-muted mt-1">
                                        Productos afectados: {promotion.affectedProductIds.length}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </>
                            ) : (                              <>
                                {/* Mostrar descuento general si no hay promociones específicas */}
                                {order.discountAmount && order.discountAmount > 0 && (
                                  <div className="py-2">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                      <span className="text-dark small fw-bold">Descuento aplicado</span>
                                      <Badge bg="success" style={{ fontSize: '0.7rem' }}>
                                        {order.discountPercentage ? `-${order.discountPercentage}%` : 'Descuento'}
                                      </Badge>
                                    </div>
                                    <div className="d-flex justify-content-between small">
                                      <span className="text-success fw-bold">Monto descontado:</span>
                                      <span className="text-success fw-bold">-${order.discountAmount.toLocaleString()}</span>
                                    </div>
                                    {order.subtotalBeforeDiscount && (
                                      <div className="d-flex justify-content-between small">
                                        <span className="text-muted">Subtotal original:</span>
                                        <span>${order.subtotalBeforeDiscount.toLocaleString()}</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </>
                            )}
                            
                            {/* Resumen de ahorros */}
                            {hasDiscounts(order) && (
                              <div className="mt-3 pt-2" style={{ borderTop: "1px solid #dee2e6" }}>
                                <div className="d-flex justify-content-between">
                                  <strong className="text-success small">Total ahorrado:</strong>                                  <strong className="text-success small">
                                    ${(order.discountAmount || 0).toLocaleString()}
                                  </strong>
                                </div>
                              </div>
                            )}
                          </Card.Body>
                        </Card>
                      </Col>
                    )}

                    {/* Historial de estados */}
                    <Col md={hasDiscounts(order) ? 4 : 6}>
                      <Card className="h-100" style={{ border: "2px solid #dee2e6" }}>
                        <Card.Header 
                          className="bg-light py-2"
                          style={{ borderBottom: "2px solid #dee2e6" }}
                        >
                          <h6 className="mb-0 text-muted">
                            <i className="bi bi-clock-history me-2"></i>
                            Historial de estados
                          </h6>
                        </Card.Header>
                        <Card.Body className="py-2">
                          {order.statusHistory && order.statusHistory.length > 0 ? (
                            order.statusHistory.map((status, index) => (
                              <Row 
                                key={`${order.id}-status-${status.deliveryStatusId}-${index}`} 
                                className="align-items-center py-2"
                                style={{ 
                                  borderBottom: index < order.statusHistory!.length - 1 ? "1px solid #dee2e6" : "none"
                                }}
                              >
                                <Col xs={1}>
                                  <div 
                                    className="rounded-circle"
                                    style={{
                                      width: "10px",
                                      height: "10px",
                                      backgroundColor: index === 0 ? "#cc444b" : "#dee2e6",
                                      border: "1px solid #adb5bd"
                                    }}
                                  ></div>
                                </Col>
                                <Col xs={7}>
                                  <span className={`small ${index === 0 ? "fw-bold text-dark" : "text-muted"}`}>
                                    {status.statusName || `Estado ${status.deliveryStatusId}`}
                                  </span>
                                </Col>
                                <Col xs={4} className="text-end">
                                  <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                                    {formatDate(status.date)}
                                  </span>
                                </Col>
                              </Row>
                            ))
                          ) : (
                            <span className="text-muted fst-italic small">Sin historial disponible</span>
                          )}
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </div>
              </Collapse>
            </Card.Body>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default OrdersList;