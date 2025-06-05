export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  categoryId: number;
  availabilityId: number;
}

export interface AddProductModalProps {
  show: boolean;
  onHide: () => void;
  categories: Category[];
  availabilities: Availability[];
  refreshProducts: () => void;
}

export interface AddToCartButtonProps {
  productId: number;
  refreshCart: () => void;
}

export interface Category {
  id: number;
  name: string;
}

export interface Availability {
  id: number;
  name: string;
}

export interface CartItem {
  shoppingCartId: number;
  productId: number;
  quantity: number;
  totalPrice: number;
}

export interface CartItemWithProductDetails extends CartItem {
  productName: string;
  imageUrl: string;
  price: number;
}

export interface ProductFilters {
  categoryId?: number;
  availabilityId?: number;
  minPrice?: string | number;
  maxPrice?: string | number;
  name?: string;
}

export interface DashboardProps {
  products: Product[];
  categories: Category[];
  availabilities: Availability[];
  filters: ProductFilters;
  setFilters: (filters: ProductFilters) => void;
  setCategoryFilter: (categoryId?: number) => void;
  refreshProducts: () => void;
}

export interface ClientDashboardProps {
  products: Product[];
  categories: Category[];
  availabilities: Availability[];
  filters: ProductFilters;
  setFilters: (filters: ProductFilters) => void;
  setCategoryFilter: (categoryId?: number) => void;
}

export interface AdminDashboardProps {
  products: Product[];
  categories: Category[];
  availabilities: Availability[];
  filters: ProductFilters;
  setFilters: (filters: ProductFilters) => void;
  setCategoryFilter: (categoryId?: number) => void;
  refreshProducts: () => void;
}

export type DeleteProductModalProps = {
  showDeleteModal: boolean;
  setShowDeleteModal: (show: boolean) => void;
  product: { name: string };
  handleConfirmDelete: () => void;
  isDeleting: boolean;
};

export interface EditProductModalProps {
  showEditModal: boolean;
  setShowEditModal: (show: boolean) => void;
  product: Product;
  categories?: Category[];
  availabilities?: Availability[];
  refreshProducts?: () => void;
  getImageUrl: (imageUrl: string) => string;
}

export interface ProductFiltersProps {
  title: string;
  filters: ProductFilters;
  categories: Category[];
  activeCategory: number | undefined;
  availabilities: Availability[];
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleCategoryClick: (categoryId?: number) => void;
}

export interface ProductItemProps {
  product: Product;
  isAdmin?: boolean;
  refreshProducts?: () => void;
  categories?: Category[];
  availabilities?: Availability[];
  refreshCart?: () => void;
  getImageUrl: (imageUrl: string) => string;
}

export interface ProductsListProps {
  products: Product[];
  isAdmin?: boolean;
  refreshProducts?: () => void;
  categories?: Category[];
  availabilities?: Availability[];
  refreshCart?: () => void;
  activeCategory?: number;
  activeCategoryName?: string;
}

export interface CartState {
  items: CartItemWithProductDetails[];
  totalItems: number;
  totalAmount: number;
  loading: boolean;
  error: string | null;
}

export interface ProductsState {
  list: Product[];
}

export interface UserState {
  token: string | null;
  isAuthenticated: boolean;
  roles: string[];
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  address: string;
  shoppingCartId: number;
  notificationsIds: number[];
  ordersIds: number[];
  rolesIds: number[];
}

export interface Order {
  id: number;
  orderDate: string;
  totalPrice: number;
  userId: number;
  paymentMethodId: number;
  shippingOptionId: number;
  products: OrderProduct[];
}

export interface OrderProduct {
  id: number;
  quantity: number;
  name?: string;
  price?: number;
  imageUrl?: string;
}

export interface CreateOrderRequest {
  orderDate: string;
  totalPrice: number;
  userId: number;
  paymentMethodId: number;
  shippingOptionId: number;
  products: {
    id: number;
    quantity: number;
  }[];
}

export interface OrderStatus {
  orderId: number;
  deliveryStatusId: number;
  date: string;
  statusName?: string;
}

export interface DeliveryStatus {
  id: number;
  name: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
}

export interface ShippingOption {
  id: number;
  name: string;
  price: number;
}

export interface OrderWithStatus extends Order {
  currentStatus?: DeliveryStatus;
  statusHistory?: OrderStatus[];
  paymentMethod?: PaymentMethod;
  shippingOption?: ShippingOption;
  statusUpdatedDate?: string;
  subtotal?: number;
}

// WebSocket Notification Types
export interface WebSocketMessage {
  type: string;
  timestamp: number;
}

export interface WebSocketOutgoingMessage extends WebSocketMessage {
  type: 'request_personalized_promotions' | 'ping';
}

export interface WebSocketIncomingMessage extends WebSocketMessage {
  type: 'welcome' | 'promotion_notification' | 'personal_promotion' | 'personalized_promotions_requested';
}

export interface WelcomeMessage extends WebSocketIncomingMessage {
  type: 'welcome';
  message: string;
  sessionId: string;
}

export interface PromotionNotificationMessage extends WebSocketIncomingMessage {
  type: 'promotion_notification';
  data: {
    id: number;
    name: string;
    discountPercentage: number;
    categoryName: string;
    isActive: boolean;
  };
}

export interface PersonalPromotionMessage extends WebSocketIncomingMessage {
  type: 'personal_promotion';
  userId: number;
  promotion: {
    id: number;
    name: string;
    discount: string;
    category: string;
  };
}

export interface NotificationItem {
  id: string;
  type: 'promotion' | 'personal_promotion' | 'system';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  data?: Record<string, unknown>;
}

export interface WebSocketState {
  connected: boolean;
  connecting: boolean;
  error: string | null;
  activeConnections: number;
}

export interface NotificationsState {
  notifications: NotificationItem[];
  unreadCount: number;
  webSocket: WebSocketState;
}