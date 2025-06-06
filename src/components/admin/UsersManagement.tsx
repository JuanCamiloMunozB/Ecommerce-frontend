import React, { useState, useEffect } from 'react';
import { Modal, Button, Alert, Badge, Spinner, Collapse, Card } from 'react-bootstrap';
import { getUsersWithRoles, updateUserRole, getAllRoles, addOrderStatus, getAvailableDeliveryStatuses } from '../../services/adminService';
import { getUserOrdersWithStatus } from '../../services/orderService';
import type { UserWithRoles, Role, AddOrderStatusRequest } from '../../services/adminService';
import type { OrderWithStatus, DeliveryStatusData, AppliedPromotion } from '../../types/interfaces';

const UsersManagement: React.FC = () => {
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [deliveryStatuses, setDeliveryStatuses] = useState<DeliveryStatusData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [userOrders, setUserOrders] = useState<{ [userId: number]: OrderWithStatus[] }>({});
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithStatus | null>(null);
  const [newRoleId, setNewRoleId] = useState<number | null>(null);
  const [newStatusId, setNewStatusId] = useState<number | null>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'danger' | 'info'; message: string } | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState<{ [userId: number]: boolean }>({});
  const [expandedUsers, setExpandedUsers] = useState<{ [userId: number]: boolean }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, rolesData, statusesData] = await Promise.all([
        getUsersWithRoles(),
        getAllRoles(),
        getAvailableDeliveryStatuses()
      ]);
      setUsers(usersData);
      setRoles(rolesData);
      setDeliveryStatuses(statusesData);
    } catch (error) {
      setAlert({ type: 'danger', message: 'Error al cargar los datos' });
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasDiscounts = (order: OrderWithStatus) => {
    return order.discountAmount && order.discountAmount > 0;
  };

  const getOriginalPrice = (order: OrderWithStatus) => {
    if (order.subtotalBeforeDiscount) {
      return order.subtotalBeforeDiscount + (order.shippingOption?.price || 0);
    }
    return null;
  };

  const getStatusBadgeColor = (statusName: string) => {
    switch (statusName?.toLowerCase()) {
      case 'preparing':
      case 'pendiente':
        return 'warning';
      case 'shipped':
      case 'enviado':
        return 'info';
      case 'in_transit':
      case 'en_transito':
        return 'primary';
      case 'delivered':
      case 'entregado':
        return 'success';
      case 'failed':
      case 'fallido':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  const getImageUrl = (imageUrl: string) => {
    return imageUrl || '/placeholder-image.jpg';
  };

  const getRoleBadgeColor = (roleName: string) => {
    switch (roleName?.toLowerCase()) {
      case 'admin':
      case 'administrador':
        return 'danger';
      case 'client':
      case 'cliente':
        return 'primary';
      case 'moderator':
      case 'moderador':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  const handleToggleOrders = async (user: UserWithRoles) => {
    if (expandedUsers[user.id]) {
      setExpandedUsers(prev => ({ ...prev, [user.id]: false }));
    } else {
      setExpandedUsers(prev => ({ ...prev, [user.id]: true }));
      
      if (!userOrders[user.id]) {
        try {
          setOrdersLoading(prev => ({ ...prev, [user.id]: true }));
          const orders = await getUserOrdersWithStatus(user.id);
          
          // Debug: Log the orders structure for admin panel
          console.log(`Admin - User ${user.id} orders:`, orders);
          orders.forEach(order => {
            console.log(`Admin - Order ${order.id} status history:`, order.statusHistory);
          });
          
          setUserOrders(prev => ({ ...prev, [user.id]: orders }));
        } catch (error) {
          setAlert({ type: 'danger', message: 'Error al cargar las órdenes del usuario' });
          console.error('Error loading user orders:', error);
        } finally {
          setOrdersLoading(prev => ({ ...prev, [user.id]: false }));
        }
      }
    }
  };

  const handleViewOrderDetail = (order: OrderWithStatus) => {
    setSelectedOrder(order);
    setShowOrderDetailModal(true);
  };

  const handleUpdateOrderStatus = async () => {
    if (!selectedOrder || !newStatusId) return;

    try {
      setModalLoading(true);
      const orderStatusData: AddOrderStatusRequest = {
        orderId: selectedOrder.id,
        deliveryStatusId: newStatusId,
        date: new Date().toISOString()
      };

      await addOrderStatus(orderStatusData);
      setAlert({ type: 'success', message: 'Estado de orden actualizado correctamente' });
      setShowStatusModal(false);
      setSelectedOrder(null);
      setNewStatusId(null);

      // Reload user orders to reflect changes
      if (selectedUser) {
        const orders = await getUserOrdersWithStatus(selectedUser.id);
        setUserOrders(prev => ({ ...prev, [selectedUser.id]: orders }));
      }
    } catch (error) {
      setAlert({ type: 'danger', message: 'Error al actualizar el estado de la orden' });
      console.error('Error updating order status:', error);
    } finally {
      setModalLoading(false);
    }
  };

  const handleRoleChange = async () => {
    if (!selectedUser || !newRoleId) return;

    const alreadyHasRole = selectedUser.roles.some(role => role.id === newRoleId);
    if (alreadyHasRole) {
      setAlert({ type: 'danger', message: 'El usuario ya tiene ese rol' });
      setShowRoleModal(false);
      setSelectedUser(null);
      setNewRoleId(null);
      return;
    }

    try {
      setModalLoading(true);
      await updateUserRole(selectedUser.id, newRoleId);
      setAlert({ type: 'success', message: 'Rol actualizado correctamente' });
      await loadData();
      setShowRoleModal(false);
      setSelectedUser(null);
      setNewRoleId(null);
    } catch (error) {
      setAlert({ type: 'danger', message: 'Error al actualizar el rol' });
      console.error('Error updating role:', error);
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <Spinner animation="border" style={{ color: "#cc444b" }} />
        <span className="ms-2" style={{ color: "#cc444b" }}>Cargando usuarios...</span>
      </div>
    );
  }

  return (
    <div className="container-fluid p-0" style={{ backgroundColor: "#ffffff" }}>
      {alert && (
        <Alert 
          variant={alert.type} 
          onClose={() => setAlert(null)} 
          dismissible 
          className="mb-4 mx-4"
          style={{ 
            borderLeft: `4px solid ${alert.type === 'success' ? '#28a745' : alert.type === 'danger' ? '#cc444b' : '#17a2b8'}`,
            backgroundColor: alert.type === 'success' ? '#d4edda' : alert.type === 'danger' ? '#fff0f1' : '#d1ecf1'
          }}
        >
          {alert.message}
        </Alert>
      )}

      <div className="p-4" style={{ borderBottom: "1px solid #ffebec" }}>
        <div className="d-flex justify-content-between align-items-center">
          <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins", margin: 0 }}>
            <i className="bi bi-people me-2"></i>
            Gestión de usuarios
          </h4>
          <button 
            className="btn"
            onClick={loadData}
            disabled={loading}
            style={{
              backgroundColor: "#cc444b",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              padding: "8px 16px",
              boxShadow: "0 2px 4px rgba(204, 68, 75, 0.25)",
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "#a9383e";
              e.currentTarget.style.boxShadow = "0 4px 8px rgba(204, 68, 75, 0.3)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "#cc444b";
              e.currentTarget.style.boxShadow = "0 2px 4px rgba(204, 68, 75, 0.25)";
            }}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Actualizar
          </button>
        </div>
      </div>

      <div className="p-4">
        {users.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-people" style={{ fontSize: '3rem', color: '#ffebec' }}></i>
            <p className="text-muted mt-2">No hay usuarios registrados</p>
          </div>
        ) : (
          <div className="row g-3">
            {users.map(user => (
              <div key={user.id} className="col-12">
                <div 
                  className="card shadow-sm h-100"
                  style={{ 
                    border: "1px solid #ffebec",
                    borderRadius: "8px",
                    transition: "all 0.2s ease"
                  }}
                >
                  <div className="card-body">
                    {/* Header del usuario */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-center mb-2">
                          <div 
                            className="rounded-circle d-flex align-items-center justify-content-center me-3"
                            style={{ 
                              width: "40px", 
                              height: "40px", 
                              backgroundColor: "#fff0f1",
                              color: "#cc444b"
                            }}
                          >
                            <i className="bi bi-person-fill"></i>
                          </div>
                          <div>
                            <h6 className="mb-0" style={{ color: "#cc444b", fontWeight: "600" }}>
                              {user.username}
                            </h6>
                            <small className="text-muted">ID: {user.id}</small>
                          </div>
                        </div>
                        
                        <div className="row">
                          <div className="col-md-4">
                            <small className="text-muted d-block">
                              <i className="bi bi-envelope me-1" style={{ color: "#cc444b" }}></i>
                              {user.email}
                            </small>
                          </div>
                          <div className="col-md-4">
                            <small className="text-muted d-block">
                              <i className="bi bi-geo-alt me-1" style={{ color: "#cc444b" }}></i>
                              {user.address}
                            </small>
                          </div>
                          <div className="col-md-4">
                            <small className="text-muted d-block">
                              <i className="bi bi-box me-1" style={{ color: "#cc444b" }}></i>
                              {user.ordersIds.length} órdenes
                            </small>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex flex-column align-items-end"> 
                        <div className="btn-group" role="group">
                          <button
                            className="btn btn-sm"
                            onClick={() => {
                              setSelectedUser(user);
                              setNewRoleId(user.rolesIds[0] || null);
                              setShowRoleModal(true);
                            }}
                            style={{
                              color: "#cc444b",
                              border: "1px solid #cc444b",
                              backgroundColor: "#ffffff",
                              transition: "all 0.2s ease"
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.backgroundColor = "#fff0f1";
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.backgroundColor = "#ffffff";
                            }}
                          >
                            <i className="bi bi-person-gear me-1"></i>
                            Roles
                          </button>
                          
                          <button
                            className="btn btn-sm"
                            onClick={() => handleToggleOrders(user)}
                            disabled={user.ordersIds.length === 0}
                            style={{
                              color: "#cc444b",
                              border: "1px solid #cc444b",
                              backgroundColor: expandedUsers[user.id] ? "#fff0f1" : "#ffffff",
                              transition: "all 0.2s ease",
                              opacity: user.ordersIds.length === 0 ? 0.5 : 1,
                              cursor: user.ordersIds.length === 0 ? 'not-allowed' : 'pointer'
                            }}
                            onMouseOver={(e) => {
                              if (!expandedUsers[user.id] && user.ordersIds.length > 0) {
                                e.currentTarget.style.backgroundColor = "#fff0f1";
                              }
                            }}
                            onMouseOut={(e) => {
                              if (!expandedUsers[user.id] && user.ordersIds.length > 0) {
                                e.currentTarget.style.backgroundColor = "#ffffff";
                              }
                            }}
                          >
                            <i className={`bi bi-chevron-${expandedUsers[user.id] ? 'up' : 'down'} me-1`}></i>
                            Órdenes ({user.ordersIds.length})
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Lista de órdenes desplegable */}
                    <Collapse in={expandedUsers[user.id]}>
                      <div>
                        <hr style={{ borderColor: "#ffebec" }} />
                        <div style={{ backgroundColor: "#fafafa", borderRadius: "6px", padding: "16px" }}>
                          <h6 style={{ color: "#cc444b", fontWeight: "600", marginBottom: "16px" }}>
                            <i className="bi bi-list-ul me-2"></i>
                            Órdenes de {user.username}
                          </h6>
                          
                          {ordersLoading[user.id] ? (
                            <div className="text-center py-3">
                              <Spinner animation="border" size="sm" style={{ color: "#cc444b" }} />
                              <span className="ms-2 small">Cargando órdenes...</span>
                            </div>
                          ) : userOrders[user.id]?.length === 0 ? (
                            <div className="text-center py-3">
                              <i className="bi bi-cart-x" style={{ fontSize: '1.5rem', color: '#ccc' }}></i>
                              <p className="text-muted mt-2 small">No hay órdenes para este usuario</p>
                            </div>
                          ) : (
                            <div className="row g-2">
                              {userOrders[user.id]?.map(order => (
                                <div key={order.id} className="col-md-6 col-lg-4">
                                  <div 
                                    className="card h-100"
                                    style={{ 
                                      border: "1px solid #ffebec",
                                      borderRadius: "6px",
                                      backgroundColor: "#ffffff"
                                    }}
                                  >
                                    <div className="card-body p-3">
                                      <div className="d-flex justify-content-between align-items-center mb-2">
                                        <h6 className="card-title mb-0" style={{ color: "#cc444b", fontSize: "0.9rem" }}>
                                          Orden #{order.id}
                                        </h6>
                                        <div className="d-flex gap-1">
                                          <Badge 
                                            bg={getStatusBadgeColor(order.currentStatus?.name || '')}
                                            style={{ fontSize: "0.7rem" }}
                                          >
                                            {order.currentStatus?.name || 'Sin estado'}
                                          </Badge>
                                          <button
                                            className="btn btn-sm p-1"
                                            onClick={() => handleViewOrderDetail(order)}
                                            style={{
                                              color: "#cc444b",
                                              border: "1px solid #cc444b",
                                              backgroundColor: "#ffffff",
                                              width: "24px",
                                              height: "24px",
                                              display: "flex",
                                              alignItems: "center",
                                              justifyContent: "center"
                                            }}
                                            title="Ver detalles"
                                          >
                                            <i className="bi bi-eye" style={{ fontSize: "0.7rem" }}></i>
                                          </button>
                                          <button
                                            className="btn btn-sm p-1"
                                            onClick={() => {
                                              setSelectedOrder(order);
                                              setSelectedUser(user);
                                              setNewStatusId(null);
                                              setShowStatusModal(true);
                                            }}
                                            style={{
                                              color: "#cc444b",
                                              border: "1px solid #cc444b",
                                              backgroundColor: "#ffffff",
                                              width: "24px",
                                              height: "24px",
                                              display: "flex",
                                              alignItems: "center",
                                              justifyContent: "center"
                                            }}
                                            title="Editar estado"
                                          >
                                            <i className="bi bi-pencil" style={{ fontSize: "0.7rem" }}></i>
                                          </button>
                                        </div>
                                      </div>

                                      <div className="mb-2">
                                        <small className="text-muted d-block">
                                          <i className="bi bi-calendar3 me-1"></i>
                                          {new Date(order.orderDate).toLocaleDateString()}
                                        </small>
                                        <small className="text-muted d-block">
                                          <i className="bi bi-credit-card me-1"></i>
                                          {order.paymentMethod?.name || 'No especificado'}
                                        </small>
                                        <small className="text-muted d-block">
                                          <i className="bi bi-truck me-1"></i>
                                          {order.shippingOption?.name || 'No especificado'}
                                        </small>
                                      </div>

                                      <div 
                                        className="p-2 rounded"
                                        style={{ backgroundColor: "#fff0f1" }}
                                      >
                                        <div className="d-flex justify-content-between small mb-1">
                                          <span>Productos:</span>
                                          <span>${(order.subtotal || 0).toLocaleString()}</span>
                                        </div>
                                        
                                        {hasDiscounts(order) && (
                                          <div className="d-flex justify-content-between small mb-1" style={{ color: "#28a745" }}>
                                            <span>
                                              <i className="bi bi-tag-fill me-1"></i>
                                              Descuentos:
                                            </span>
                                            <span>-${(order.discountAmount || 0).toLocaleString()}</span>
                                          </div>
                                        )}
                                        
                                        <div className="d-flex justify-content-between small mb-1">
                                          <span>Envío:</span>
                                          <span>${(order.shippingOption?.price || 0).toLocaleString()}</span>
                                        </div>
                                        <hr className="my-1" />
                                        <div className="d-flex justify-content-between">
                                          <strong style={{ fontSize: "0.9rem" }}>Total:</strong>
                                          <div className="d-flex flex-column text-end">
                                            <strong style={{ fontSize: "0.9rem", color: "#cc444b" }}>
                                              ${(order.totalPrice || 0).toLocaleString()}
                                            </strong>
                                            {getOriginalPrice(order) && (
                                              <small className="text-muted text-decoration-line-through">
                                                ${getOriginalPrice(order)?.toLocaleString()}
                                              </small>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      <div className="mt-2">
                                        <small className="text-muted">
                                          {order.products.length} producto{order.products.length !== 1 ? 's' : ''}
                                          {hasDiscounts(order) && (
                                            <Badge bg="success" className="ms-2" style={{ fontSize: "0.6rem" }}>
                                              {order.appliedPromotions?.length || 1} promoción{(order.appliedPromotions?.length || 1) !== 1 ? 'es' : ''}
                                            </Badge>
                                          )}
                                        </small>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </Collapse>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal para ver detalles de orden */}
      <Modal show={showOrderDetailModal} onHide={() => setShowOrderDetailModal(false)} size="lg" centered>
        <Modal.Header closeButton style={{ borderBottom: "1px solid #ffebec" }}>
          <Modal.Title style={{ color: "#cc444b", fontFamily: "Poppins" }}>
            <i className="bi bi-receipt me-2"></i>
            Detalles de Orden #{selectedOrder?.id}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <>
              {/* Información básica de la orden */}
              <div className="mb-4 p-3 rounded" style={{ backgroundColor: "#fff0f1" }}>
                <div className="row">
                  <div className="col-md-6">
                    <h6 style={{ color: "#cc444b" }}>Información de la Orden</h6>
                    <p className="mb-1"><strong>Fecha:</strong> {new Date(selectedOrder.orderDate).toLocaleDateString()}</p>
                    <p className="mb-1"><strong>Estado:</strong> 
                      <Badge bg={getStatusBadgeColor(selectedOrder.currentStatus?.name || '')} className="ms-2">
                        {selectedOrder.currentStatus?.name || 'Sin estado'}
                      </Badge>
                    </p>
                    <p className="mb-0"><strong>Método de pago:</strong> {selectedOrder.paymentMethod?.name}</p>
                  </div>
                  <div className="col-md-6">
                    <h6 style={{ color: "#cc444b" }}>Envío</h6>
                    <p className="mb-1"><strong>Método:</strong> {selectedOrder.shippingOption?.name}</p>
                    <p className="mb-0"><strong>Costo:</strong> ${(selectedOrder.shippingOption?.price || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Promociones aplicadas - Estilo igual a OrderList */}
              {hasDiscounts(selectedOrder) && (
                <div className="mb-4">
                  <h6 style={{ color: "#cc444b", fontWeight: "600" }}>
                    <i className="bi bi-tag-fill me-2"></i>
                    Descuentos aplicados
                  </h6>
                  <Card style={{ border: "2px solid #dee2e6" }}>
                    <Card.Body className="py-2">
                      {selectedOrder.appliedPromotions && selectedOrder.appliedPromotions.length > 0 ? (
                        <>
                          {selectedOrder.appliedPromotions.map((promotion: AppliedPromotion, index: number) => (
                            <div 
                              key={`${selectedOrder.id}-promo-${index}`}
                              className="py-2"
                              style={{ 
                                borderBottom: index < (selectedOrder.appliedPromotions?.length || 0) - 1 ? "1px solid #dee2e6" : "none"
                              }}
                            >
                              <div className="d-flex justify-content-between align-items-start mb-1">
                                <span className="text-dark small fw-bold">
                                  {promotion.promotionName}
                                </span>
                                <Badge bg="success" style={{ fontSize: '0.7rem' }}>
                                  -{promotion.discountPercentage}%
                                </Badge>
                              </div>
                              <div className="small text-muted mb-1">
                                Categoría: {promotion.categoryName}
                              </div>                              <div className="d-flex justify-content-between small">
                                <span className="text-muted">Monto original:</span>
                                <span>${promotion.originalAmount?.toLocaleString() || '0'}</span>
                              </div>
                              <div className="d-flex justify-content-between small">
                                <span className="text-success fw-bold">Descuento:</span>
                                <span className="text-success fw-bold">-${promotion.discountAmount?.toLocaleString() || '0'}</span>
                              </div>
                              <div className="d-flex justify-content-between small">
                                <span className="text-dark">Monto final:</span>
                                <span className="fw-bold">${promotion.finalAmount?.toLocaleString() || '0'}</span>
                              </div>
                              {promotion.affectedProductIds && promotion.affectedProductIds.length > 0 && (
                                <div className="small text-muted mt-1">
                                  Productos afectados: {promotion.affectedProductIds.length}
                                </div>
                              )}
                            </div>
                          ))}
                          
                          {/* Resumen de ahorros */}                          <div className="mt-3 pt-2" style={{ borderTop: "1px solid #dee2e6" }}>
                            <div className="d-flex justify-content-between">
                              <strong className="text-success small">Total ahorrado:</strong>
                              <strong className="text-success small">
                                ${(selectedOrder.discountAmount || 0).toLocaleString()}
                              </strong>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="py-2">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="text-dark small fw-bold">Descuento aplicado</span>                            <Badge bg="success" style={{ fontSize: '0.7rem' }}>
                              {selectedOrder.discountPercentage ? `-${selectedOrder.discountPercentage}%` : 'Descuento'}
                            </Badge>
                          </div>                          <div className="d-flex justify-content-between small">
                            <span className="text-success fw-bold">Monto descontado:</span>
                            <span className="text-success fw-bold">-${(selectedOrder.discountAmount || 0).toLocaleString()}</span>
                          </div>
                          {selectedOrder.subtotalBeforeDiscount && (
                            <div className="d-flex justify-content-between small">
                              <span className="text-muted">Subtotal original:</span>
                              <span>${selectedOrder.subtotalBeforeDiscount.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </div>
              )}

              {/* Lista de productos */}
              <div className="mb-4">
                <h6 style={{ color: "#cc444b", fontWeight: "600" }}>
                  <i className="bi bi-box-seam me-2"></i>
                  Productos Solicitados ({selectedOrder.products.length})
                </h6>
                <div className="row g-3">
                  {selectedOrder.products.map((product, index) => (
                    <div key={index} className="col-md-6">
                      <div 
                        className="p-3 rounded border d-flex"
                        style={{ backgroundColor: "#ffffff", borderColor: "#ffebec" }}
                      >
                        {product.imageUrl && (
                          <img
                            src={getImageUrl(product.imageUrl)}
                            alt={product.name}
                            style={{
                              width: "60px",
                              height: "60px",
                              objectFit: "cover",
                              borderRadius: "6px",
                              marginRight: "12px"
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                        <div className="flex-grow-1">
                          <h6 className="mb-2" style={{ fontWeight: "600", color: "#333" }}>
                            {product.name || `Producto #${product.id}`}
                          </h6>
                          <div className="d-flex justify-content-between mb-1">
                            <span className="text-muted">Cantidad:</span>
                            <strong>{product.quantity}</strong>
                          </div>
                          <div className="d-flex justify-content-between mb-1">
                            <span className="text-muted">Precio unitario:</span>
                            <span>${(product.price || 0).toLocaleString()}</span>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span className="text-muted">Subtotal:</span>
                            <strong style={{ color: "#cc444b" }}>
                              ${((product.price || 0) * product.quantity).toLocaleString()}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resumen financiero */}
              <div className="p-3 rounded" style={{ backgroundColor: "#fff0f1" }}>
                <h6 style={{ color: "#cc444b", fontWeight: "600", marginBottom: "16px" }}>
                  Resumen Financiero
                </h6>
                
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal (productos):</span>
                  <span>${(selectedOrder.subtotal || 0).toLocaleString()}</span>
                </div>
                
                {hasDiscounts(selectedOrder) && (
                  <div className="d-flex justify-content-between mb-2" style={{ color: "#28a745" }}>                    <span>
                      <i className="bi bi-tag-fill me-1"></i>
                      Total descuentos:
                    </span>
                    <span>-${(selectedOrder.discountAmount || 0).toLocaleString()}</span>
                  </div>
                )}
                
                <div className="d-flex justify-content-between mb-2">
                  <span>Costo de envío:</span>
                  <span>${(selectedOrder.shippingOption?.price || 0).toLocaleString()}</span>
                </div>
                
                <hr />
                
                <div className="d-flex justify-content-between">
                  <strong style={{ fontSize: "1.1rem" }}>Total Final:</strong>
                  <strong style={{ fontSize: "1.1rem", color: "#cc444b" }}>
                    ${(selectedOrder.totalPrice || 0).toLocaleString()}
                  </strong>
                </div>

                {hasDiscounts(selectedOrder) && (
                  <div className="mt-2 text-center">                    <small style={{ color: "#28a745" }}>
                      <i className="bi bi-check-circle me-1"></i>
                      El cliente ahorró ${(selectedOrder.discountAmount || 0).toLocaleString()} con promociones
                    </small>
                  </div>
                )}
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer style={{ borderTop: "1px solid #ffebec" }}>
          <Button 
            variant="secondary" 
            onClick={() => setShowOrderDetailModal(false)}
          >
            Cerrar
          </Button>
          {selectedOrder && (
            <Button 
              onClick={() => {
                setShowOrderDetailModal(false);
                setNewStatusId(null);
                setShowStatusModal(true);
              }}
              style={{
                backgroundColor: "#cc444b",
                borderColor: "#cc444b"
              }}
            >
              <i className="bi bi-pencil me-2"></i>
              Editar Estado
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Modal para cambiar rol */}
      <Modal show={showRoleModal} onHide={() => setShowRoleModal(false)} centered>
        <Modal.Header closeButton style={{ borderBottom: "1px solid #ffebec" }}>
          <Modal.Title style={{ color: "#cc444b", fontFamily: "Poppins" }}>
            <i className="bi bi-person-gear me-2"></i>
            Cambiar rol de usuario
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <>
              <div className="mb-3 p-3 rounded" style={{ backgroundColor: "#fff0f1" }}>
                <p className="mb-1"><strong>Usuario:</strong> {selectedUser.username}</p>
                <p className="mb-0"><strong>Email:</strong> {selectedUser.email}</p>
              </div>
              
              <div className="mb-3">
                <label className="form-label" style={{ color: "#cc444b", fontWeight: "600" }}>
                  Roles actuales:
                </label>
                <div>
                  {selectedUser.roles.map(role => (
                    <Badge key={role.id} bg={getRoleBadgeColor(role.name)} className="me-1">
                      {role.name.replace('ROLE_', '')}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" style={{ color: "#cc444b", fontWeight: "600" }}>
                  Nuevo rol:
                </label>
                <select 
                  className="form-select"
                  value={newRoleId || ''}
                  onChange={(e) => setNewRoleId(Number(e.target.value))}
                  style={{ 
                    borderColor: "#ffebec",
                    transition: "box-shadow 0.3s ease" 
                  }}
                  onFocus={(e) => e.target.style.boxShadow = "0 0 0 0.2rem rgba(204, 68, 75, 0.15)"}
                  onBlur={(e) => e.target.style.boxShadow = ""}
                >
                  <option value="">Seleccionar rol</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.id}>
                      {role.name.replace('ROLE_', '')}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer style={{ borderTop: "1px solid #ffebec" }}>
          <Button 
            variant="secondary" 
            onClick={() => setShowRoleModal(false)}
            style={{ border: "1px solid #6c757d" }}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleRoleChange}
            disabled={!newRoleId || modalLoading}
            style={{
              backgroundColor: "#cc444b",
              borderColor: "#cc444b",
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#a9383e"}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#cc444b"}
          >
            {modalLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Actualizando...
              </>
            ) : (
              'Actualizar rol'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal para cambiar estado de orden */}
      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)} centered>
        <Modal.Header closeButton style={{ borderBottom: "1px solid #ffebec" }}>
          <Modal.Title style={{ color: "#cc444b", fontFamily: "Poppins" }}>
            <i className="bi bi-truck me-2"></i>
            Actualizar estado de orden
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <>
              <div className="mb-3 p-3 rounded" style={{ backgroundColor: "#fff0f1" }}>
                <h6 style={{ color: "#cc444b" }}>Orden #{selectedOrder.id}</h6>
                <div className="row">
                  <div className="col-6">
                    <small className="text-muted d-block">
                      <strong>Cliente:</strong> {selectedUser?.username}
                    </small>
                    <small className="text-muted d-block">
                      <strong>Fecha:</strong> {new Date(selectedOrder.orderDate).toLocaleDateString()}
                    </small>
                  </div>
                  <div className="col-6">
                    <small className="text-muted d-block">
                      <strong>Total:</strong> ${(selectedOrder.totalPrice || 0).toLocaleString()}
                    </small>
                    <small className="text-muted d-block">
                      <strong>Envío:</strong> {selectedOrder.shippingOption?.name}
                    </small>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" style={{ color: "#cc444b", fontWeight: "600" }}>
                  Estado actual:
                </label>
                <div>
                  <Badge bg={getStatusBadgeColor(selectedOrder.currentStatus?.name || '')} className="me-2">
                    {selectedOrder.currentStatus?.name || 'Sin estado'}
                  </Badge>
                  {selectedOrder.statusUpdatedDate && (
                    <small className="text-muted">
                      (Actualizado: {new Date(selectedOrder.statusUpdatedDate).toLocaleDateString()})
                    </small>
                  )}
                </div>
              </div>
              
              <div className="mb-3">
                <label className="form-label" style={{ color: "#cc444b", fontWeight: "600" }}>
                  Nuevo estado:
                </label>
                <select 
                  className="form-select"
                  value={newStatusId || ''}
                  onChange={(e) => setNewStatusId(Number(e.target.value))}
                  style={{ 
                    borderColor: "#ffebec",
                    transition: "box-shadow 0.3s ease" 
                  }}
                  onFocus={(e) => e.target.style.boxShadow = "0 0 0 0.2rem rgba(204, 68, 75, 0.15)"}
                  onBlur={(e) => e.target.style.boxShadow = ""}
                >
                  <option value="">Seleccionar estado</option>
                  {deliveryStatuses.map(status => (
                    <option key={status.id} value={status.id}>
                      {status.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
                <div className="mt-3">
                  <label className="form-label" style={{ color: "#cc444b", fontWeight: "600" }}>
                    Historial de estados:
                  </label>
                  <div 
                    className="border rounded p-2" 
                    style={{ 
                      maxHeight: '150px', 
                      overflowY: 'auto',
                      borderColor: "#ffebec",
                      backgroundColor: "#fafafa"
                    }}
                  >
                    {selectedOrder.statusHistory.map((status, index) => (
                      <div key={`${selectedOrder.id}-${status.deliveryStatusId}-${index}`} className="d-flex justify-content-between small mb-1 pb-1 border-bottom">
                        <div className="d-flex align-items-center">
                          <div 
                            className="rounded-circle me-2"
                            style={{
                              width: "8px",
                              height: "8px",
                              backgroundColor: index === 0 ? "#cc444b" : "#dee2e6",
                              border: "1px solid #adb5bd"
                            }}
                          ></div>
                          <Badge bg={getStatusBadgeColor(status.statusName || '')} style={{ fontSize: "0.7rem" }}>
                            {status.statusName || `Estado ${status.deliveryStatusId}`}
                          </Badge>
                        </div>
                        <span className="text-muted">
                          {new Date(status.date).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer style={{ borderTop: "1px solid #ffebec" }}>
          <Button 
            variant="secondary" 
            onClick={() => setShowStatusModal(false)}
            style={{ border: "1px solid #6c757d" }}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleUpdateOrderStatus}
            disabled={!newStatusId || modalLoading}
            style={{
              backgroundColor: "#cc444b",
              borderColor: "#cc444b",
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#a9383e"}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#cc444b"}
          >
            {modalLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Actualizando...
              </>
            ) : (
              'Actualizar estado'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UsersManagement;