import React, { useState, useEffect, useCallback } from 'react';
import { Modal, Form, Button, Alert, Card, Badge } from 'react-bootstrap';
import { getPaymentMethods, getShippingOptions } from '../../services/orderService';
import { getCartSummary } from '../../services/promotionService';
import type { PaymentMethod, ShippingOption, CreateOrderRequest, OrderSummary, AppliedPromotion } from '../../types/interfaces';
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
  const [isSubmitting, setIsSubmitting] = useState(false); // Nuevo estado local para controlar el botón
  
  const { profile } = useAppSelector(state => state.user); 
  const { items } = useAppSelector(state => state.cart);
  const { createOrderError } = useAppSelector(state => state.orders);
  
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
      // Reset form data when modal opens
      setFormData({
        paymentMethodId: '',
        shippingOptionId: '',
        notes: ''
      });
      setSelectedShippingPrice(0);
      setOrderSummary(null);
      setError(null);
      setIsSubmitting(false); // Resetear el estado local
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

    // Validate that the IDs can be parsed to numbers
    const paymentMethodId = parseInt(formData.paymentMethodId);
    const shippingOptionId = parseInt(formData.shippingOptionId);
    
    if (isNaN(paymentMethodId) || paymentMethodId <= 0) {
      setError('Método de pago inválido. Por favor, selecciona un método válido.');
      return;
    }
    
    if (isNaN(shippingOptionId) || shippingOptionId <= 0) {
      setError('Opción de envío inválida. Por favor, selecciona una opción válida.');
      return;
    }

    // Validate cart items - check for productId in the actual structure
    const invalidItems = items.filter(item => {
      // Check if item has productId (actual structure)
      if (item.productId && item.productId > 0) {
        return false; // Valid item
      }
      // Check if item has product.id (nested structure)
      if (item.product?.id && item.product.id > 0) {
        return false; // Valid item
      }
      // Check if item has direct id (flat structure)
      if (item.id && item.id > 0) {
        return false; // Valid item
      }
      // If none of the structures are valid, it's an invalid item
      return true;
    });

    if (invalidItems.length > 0) {
      console.error('Invalid cart items:', invalidItems);
      setError('Algunos productos en el carrito no son válidos. Por favor, actualiza el carrito.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    dispatch(clearCreateOrderError());

    const finalTotal = orderSummary ? orderSummary.finalTotal : (totalAmount + selectedShippingPrice);

    const orderData: CreateOrderRequest = {
      totalPrice: finalTotal,
      userId: profile.id, 
      paymentMethodId: paymentMethodId,
      shippingOptionId: shippingOptionId,
      orderDate: new Date().toISOString(),
      products: items
        .map(item => {
          // Extract the product ID with fallback logic
          const productId = item.productId || item.product?.id || item.id;
          return {
            id: productId,
            quantity: item.quantity
          };
        })
        .filter(product => product.id !== undefined && product.id > 0)
        .map(product => ({
          id: product.id!,  // Use non-null assertion since we filtered out undefined values
          quantity: product.quantity
        }))
    };

    try {
      await dispatch(createOrder(orderData)).unwrap();
      
      dispatch(fetchUserOrders(profile.id));
      
      // Limpiar estados antes de cerrar el modal
      dispatch(clearCreateOrderError());
      setError(null);
      setFormData({
        paymentMethodId: '',
        shippingOptionId: '',
        notes: ''
      });
      setSelectedShippingPrice(0);
      setOrderSummary(null);
      setIsSubmitting(false);
      
      onCheckoutSuccess();
      onHide();
    } catch (err: unknown) {
      console.error('Payment error:', err);
      setIsSubmitting(false);
      
      // Extract more specific error message if available
      let errorMessage = 'Error al procesar el pago. Por favor, intenta nuevamente.';
      
      if (err && typeof err === 'object') {
        if ('message' in err && typeof err.message === 'string') {
          errorMessage = err.message;
        } else if ('response' in err && err.response && typeof err.response === 'object' && 
                   'data' in err.response && err.response.data && typeof err.response.data === 'object' &&
                   'message' in err.response.data && typeof err.response.data.message === 'string') {
          errorMessage = err.response.data.message;
        }
      }
      
      setError(errorMessage);
    }
  };

  const displayError = error || createOrderError;
  const isProcessing = isSubmitting; // Usar estado local

  const handleClose = () => {
    // Clear all states when closing modal
    dispatch(clearCreateOrderError());
    setError(null);
    setFormData({
      paymentMethodId: '',
      shippingOptionId: '',
      notes: ''
    });
    setSelectedShippingPrice(0);
    setOrderSummary(null);
    setIsSubmitting(false); // Resetear estado local
    
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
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
                        {orderSummary.appliedPromotions.map((promo: AppliedPromotion, index: number) => (
                          <div key={index} className="d-flex justify-content-between small text-success">
                            <span className="ms-3">• {promo.promotionName} ({promo.categoryName})</span>
                            <span>-${(promo.discountAmount || 0).toLocaleString()}</span>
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
        <Button variant="secondary" onClick={handleClose} disabled={isProcessing}>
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