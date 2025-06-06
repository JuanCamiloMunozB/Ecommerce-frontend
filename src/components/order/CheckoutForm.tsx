import React, { useState, useEffect, useCallback } from 'react';
import { Modal, Form, Button, Alert, Card, Badge } from 'react-bootstrap';
import { getPaymentMethods, getShippingOptions } from '../../services/orderService';
import { getCartSummary, type OrderSummary } from '../../services/promotionService';
import type { PaymentMethod, ShippingOption } from '../../services/orderService';
import type { CreateOrderRequest } from '../../types/interfaces';
import { useAppSelector, useAppDispatch } from '../../hooks/store';
import { createOrder, clearCreateOrderError, fetchUserOrders } from '../../store/slices/orderSlice';

interface CheckoutFormProps {
  show: boolean;
  onHide: () => void;
  totalAmount: number;
  onCheckoutSuccess: () => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ 
  show, 
  onHide, 
  totalAmount, 
  onCheckoutSuccess 
}) => {
  const dispatch = useAppDispatch();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [orderSummary, setOrderSummary] = useState<OrderSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { profile } = useAppSelector(state => state.user); 
  const { items } = useAppSelector(state => state.cart);
  const { createOrderLoading, createOrderError } = useAppSelector(state => state.orders);
  
  const [formData, setFormData] = useState({
    paymentMethodId: '',
    shippingOptionId: '',
    notes: ''
  });
  const [selectedShippingPrice, setSelectedShippingPrice] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!profile?.id) { 
        setError('No se pudo obtener la información del usuario');
        return;
      }
      
      const [paymentMethodsData, shippingOptionsData] = await Promise.all([
        getPaymentMethods(),
        getShippingOptions()
      ]);
      
      setPaymentMethods(paymentMethodsData);
      setShippingOptions(shippingOptionsData);
    } catch (err) {
      setError('Error al cargar los datos del formulario');
      console.error('Error fetching checkout data:', err);
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  const loadOrderSummary = useCallback(async () => {
    try {
      const shippingOptionId = parseInt(formData.shippingOptionId);
      const summary = await getCartSummary(shippingOptionId);
      setOrderSummary(summary);
    } catch (error) {
      console.error('Error loading order summary:', error);
    }
  }, [formData.shippingOptionId]);

  useEffect(() => {
    if (show) {
      fetchData();
      dispatch(clearCreateOrderError());
    }
  }, [show, dispatch, fetchData]);

  useEffect(() => {
    if (formData.shippingOptionId) {
      loadOrderSummary();
    }
  }, [formData.shippingOptionId, loadOrderSummary]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'shippingOptionId') {
      const selectedOption = shippingOptions.find(option => option.id.toString() === value);
      setSelectedShippingPrice(selectedOption ? selectedOption.price : 0);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.paymentMethodId || !formData.shippingOptionId) {
      setError('Por favor, completa todos los campos obligatorios.');
      return;
    }

    if (!profile?.id) { 
      setError('No se pudo obtener la información del usuario');
      return;
    }

    if (!items || items.length === 0) {
      setError('No hay productos en el carrito');
      return;
    }

    setError(null);
    dispatch(clearCreateOrderError());

    const finalTotal = orderSummary ? orderSummary.finalTotal : (totalAmount + selectedShippingPrice);

    const orderData: CreateOrderRequest = {
      orderDate: new Date().toISOString().split('T')[0],
      totalPrice: finalTotal,
      userId: profile.id, 
      paymentMethodId: parseInt(formData.paymentMethodId),
      shippingOptionId: parseInt(formData.shippingOptionId),      products: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    try {
      await dispatch(createOrder(orderData)).unwrap();
      dispatch(fetchUserOrders(profile.id)); 
      onCheckoutSuccess();
      onHide();
    } catch (err: unknown) {
      setError('Error al procesar el pago. Por favor, intenta nuevamente.');
      console.error('Payment error:', err);
    }
  };

  const displayError = error || createOrderError;
  const isProcessing = createOrderLoading;

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-credit-card me-2"></i>
          Finalizar compra
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="mt-3">Cargando formulario...</p>
          </div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {displayError && (
              <Alert variant="danger" className="mb-3">
                {displayError}
              </Alert>
            )}

            {/* Payment Method */}
            <Card className="mb-3">
              <Card.Header>
                <h6 className="mb-0">
                  <i className="bi bi-credit-card me-2"></i>
                  Método de pago
                </h6>
              </Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label>Selecciona un método de pago *</Form.Label>
                  <Form.Select
                    name="paymentMethodId"
                    value={formData.paymentMethodId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Seleccionar método de pago...</option>
                    {paymentMethods.map(method => (
                      <option key={method.id} value={method.id}>
                        {method.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Card.Body>
            </Card>

            {/* Shipping Options */}
            <Card className="mb-3">
              <Card.Header>
                <h6 className="mb-0">
                  <i className="bi bi-truck me-2"></i>
                  Opciones de envío
                </h6>
              </Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label>Selecciona una opción de envío *</Form.Label>
                  <Form.Select
                    name="shippingOptionId"
                    value={formData.shippingOptionId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Seleccionar opción de envío...</option>
                    {shippingOptions.map(option => (
                      <option key={option.id} value={option.id}>
                        {option.name} - ${option.price.toLocaleString()}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Card.Body>
            </Card>

            {/* Additional Notes */}
            <Card className="mb-3">
              <Card.Header>
                <h6 className="mb-0">
                  <i className="bi bi-chat-text me-2"></i>
                  Notas adicionales
                </h6>
              </Card.Header>
              <Card.Body>
                <Form.Group>
                  <Form.Label>Comentarios o instrucciones especiales</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Ejemplo: Tocar el timbre, departamento 3B, etc."
                  />
                </Form.Group>
              </Card.Body>
            </Card>

            {/* Order Summary */}
            <Card className="mb-3">
              <Card.Header>
                <h6 className="mb-0">
                  <i className="bi bi-receipt me-2"></i>
                  Resumen del pedido
                </h6>
              </Card.Header>
              <Card.Body>
                {orderSummary ? (
                  <div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Subtotal:</span>
                      <span>${orderSummary.subtotal.toLocaleString()}</span>
                    </div>
                    
                    {orderSummary.appliedPromotions.length > 0 && (
                      <div className="mb-2">
                        <small className="text-success">
                          <i className="bi bi-tag me-1"></i>
                          Promociones aplicadas:
                        </small>
                        {orderSummary.appliedPromotions.map((promo, index) => (
                          <div key={index} className="d-flex justify-content-between small text-success">
                            <span className="ms-3">• {promo.promotionName} ({promo.categoryName})</span>
                            <span>-${promo.discountAmount.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {orderSummary.totalDiscounts > 0 && (
                      <div className="d-flex justify-content-between mb-2 text-success">
                        <span><strong>Total descuentos:</strong></span>
                        <span><strong>-${orderSummary.totalDiscounts.toLocaleString()}</strong></span>
                      </div>
                    )}
                    
                    <div className="d-flex justify-content-between mb-2">
                      <span>Envío:</span>
                      <span>${orderSummary.shippingCost.toLocaleString()}</span>
                    </div>
                    <hr />
                    <div className="d-flex justify-content-between">
                      <strong>Total:</strong>
                      <strong style={{ color: "#cc444b" }}>${orderSummary.finalTotal.toLocaleString()}</strong>
                    </div>
                    
                    {orderSummary.totalDiscounts > 0 && (
                      <div className="mt-2">
                        <Badge bg="success">
                          ¡Ahorras ${orderSummary.totalDiscounts.toLocaleString()}!
                        </Badge>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Subtotal:</span>
                      <span>${totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Envío:</span>
                      <span>${selectedShippingPrice.toLocaleString()}</span>
                    </div>
                    <hr />
                    <div className="d-flex justify-content-between">
                      <strong>Total:</strong>
                      <strong style={{ color: "#cc444b" }}>${(totalAmount + selectedShippingPrice).toLocaleString()}</strong>
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Form>
        )}
      </Modal.Body>
      
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={isProcessing}>
          Cancelar
        </Button>
        <Button 
          style={{
            backgroundColor: "#cc444b",
            borderColor: "#cc444b"
          }}
          onClick={handleSubmit}
          disabled={isProcessing || loading}
        >
          {isProcessing ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Procesando...
            </>
          ) : (
            <>
              <i className="bi bi-check-circle me-2"></i>
              Confirmar pago ({orderSummary ? `$${orderSummary.finalTotal.toLocaleString()}` : `$${(totalAmount + selectedShippingPrice).toLocaleString()}`})
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CheckoutForm;