import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Card } from 'react-bootstrap';
import { getPaymentMethods, getShippingOptions } from '../../services/orderService';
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { profile } = useAppSelector(state => state.user); // Cambio aquí
  const { items } = useAppSelector(state => state.cart);
  const { createOrderLoading, createOrderError } = useAppSelector(state => state.orders);
  
  // Form data
  const [formData, setFormData] = useState({
    paymentMethodId: '',
    shippingOptionId: '',
    notes: ''
  });

  const [selectedShippingPrice, setSelectedShippingPrice] = useState(0);

  useEffect(() => {
    if (show) {
      fetchData();
      dispatch(clearCreateOrderError());
    }
  }, [show, dispatch]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!profile?.id) { // Cambio aquí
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
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Update shipping price when shipping option changes
    if (name === 'shippingOptionId') {
      const selectedOption = shippingOptions.find(option => option.id.toString() === value);
      setSelectedShippingPrice(selectedOption ? selectedOption.price : 0);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.paymentMethodId || !formData.shippingOptionId) {
      setError('Por favor, completa todos los campos obligatorios.');
      return;
    }

    if (!profile?.id) { // Cambio aquí
      setError('No se pudo obtener la información del usuario');
      return;
    }

    if (!items || items.length === 0) {
      setError('No hay productos en el carrito');
      return;
    }

    setError(null);
    dispatch(clearCreateOrderError());

    const orderData: CreateOrderRequest = {
      orderDate: new Date().toISOString().split('T')[0], // Formato YYYY-MM-DD
      totalPrice: totalAmount + selectedShippingPrice,
      userId: profile.id, // Cambio aquí
      paymentMethodId: parseInt(formData.paymentMethodId),
      shippingOptionId: parseInt(formData.shippingOptionId),
      products: items.map(item => ({
        id: item.productId,
        quantity: item.quantity
      }))
    };

    try {
      await dispatch(createOrder(orderData)).unwrap();
      // Refresh orders after creating a new one
      dispatch(fetchUserOrders(profile.id)); // Cambio aquí
      // Call success callback
      onCheckoutSuccess();
      onHide();
    } catch (err: any) {
      // Error is handled by the slice, but we can show additional context
      setError('Error al procesar el pago. Por favor, intenta nuevamente.');
      console.error('Payment error:', err);
    }
  };

  const finalTotal = totalAmount + selectedShippingPrice;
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
                  <strong style={{ color: "#cc444b" }}>${finalTotal.toLocaleString()}</strong>
                </div>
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
              Confirmar pago (${finalTotal.toLocaleString()})
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CheckoutForm;