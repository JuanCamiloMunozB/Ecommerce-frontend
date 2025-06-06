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
  description?: string;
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

export interface CartItemWithProductDetails {
  id?: number;
  productName?: string;
  productId: number;
  quantity: number;
  totalPrice: number;
  product?: {
    id: number;
    name: string;
    price: number;
    imageUrl: string;
  };
  name?: string;
  price: number;
  imageUrl?: string;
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

export interface ProductsState {
  list: Product[];
}

// Interfaces para reportes de productos
export interface ProductReportDTO {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  totalSold: number;
  revenue: number;
  averageRating?: number;
  lastSold?: string;
  availability: string;
}

export interface ProductPerformanceDTO {
  productId: number;
  productName: string;
  categoryName: string;
  totalQuantitySold: number;
  totalRevenue: number;
  averageOrderValue: number;
  uniqueCustomers: number;
  stockLevel: number;
  profitMargin?: number;
}

// Interfaces para reportes de tendencias
export interface TrendReportDTO {
  period: string;
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  topCategory: string;
  growthRate: number;
}

export interface TimePeriodSalesDTO {
  period: string;
  date: string;
  totalSales: number;
  totalOrders: number;
  uniqueCustomers: number;
}

export interface CategoryTrendDTO {
  categoryId: number;
  categoryName: string;
  totalSales: number;
  totalQuantity: number;
  averagePrice: number;
  trendPercentage: number;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  growthRate?: number;
  marketShare?: number;
}

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

export interface ReportFilters {
  dateRange: DateRangeFilter;
  limit?: number;
  category?: string;
}

// User and Profile interfaces
export interface UserProfile {
  id: number;
  username: string;
  email: string;
  address: string;
  ordersIds: number[];
  rolesIds: number[];
  shoppingCartId?: number;
  notificationsIds?: number[];
}

export interface UserState {
  profile: UserProfile | null;
  roles: string[];
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  token: string | null;
}

// Notification interfaces
export interface NotificationItem {
  id: string;
  type: 'promotion' | 'personal_promotion' | 'order' | 'system';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  data?: any;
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

// Cart interfaces
export interface CartState {
  items: CartItemWithProductDetails[];
  totalAmount: number;
  totalItems: number;
  loading: boolean;
  error: string | null;
}

// Order and Status interfaces
export interface OrderProduct {
  id: number;
  productId: number;
  quantity: number;
  name?: string;
  price?: number;
  imageUrl?: string;
}

export interface OrderStatus {
  id?: number;
  orderId: number;
  deliveryStatusId: number;
  statusName?: string;
  date: string;
}

export interface DeliveryStatus {
  id: number;
  name: string;
}

export interface DeliveryStatusData {
  id: number;
  name: string;
}

export interface CreateOrderRequest {
  totalPrice: number;
  userId: number;
  paymentMethodId: number;
  shippingOptionId: number;
  orderDate?: string; // Add optional orderDate field
  products: {
    id: number;
    quantity: number;
  }[];
}

export interface OrderWithStatus extends Order {
  currentStatus?: DeliveryStatus;
  statusHistory?: OrderStatus[];
  paymentMethod?: PaymentMethod;
  shippingOption?: ShippingOption;
  subtotal?: number;
  discountAmount?: number;
  discountPercentage?: number;
  subtotalBeforeDiscount?: number;
  appliedPromotions?: AppliedPromotion[];
  statusUpdatedDate?: string;
}

// Promotion and Order interfaces
export interface Promotion {
  id: number;
  name: string;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
}

export interface UserPreference {
  userId: number;
  username: string;
  categoryIds: number[];
  categoryNames: string[];
}

export interface AppliedPromotion {
  id?: number;
  name?: string;
  promotionName?: string;
  categoryName: string;
  discountPercentage: number;
  originalAmount?: number;
  discountAmount?: number;
  finalAmount?: number;
  affectedProductIds?: number[];
}

export interface OrderSummary {
  subtotal: number;
  shippingCost: number;
  totalDiscounts: number;
  finalTotal: number;
  appliedPromotions: AppliedPromotion[];
  summary: string;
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

export interface PaymentMethod {
  id: number;
  name: string;
}

export interface ShippingOption {
  id: number;
  name: string;
  price: number;
}

// Report interfaces - Update SalesReportDTO to match expected properties
export interface SalesReportDTO {
  orderId: number;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  paymentMethod: string;
  shippingOption: string;
  deliveryStatus: string;
  date?: string;
}

export interface ProductSalesReportDTO {
  productId: number;
  productName: string;
  categoryName: string;
  totalQuantitySold: number;
  totalRevenue: number;
  averagePrice: number;
  quantitySold: number;
  imageUrl: string;
  currentPrice: number;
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
  type: 'welcome' | 'promotion_notification' | 'personal_promotion' | 'personalized_promotions_requested' | 'order_status_notification';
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
    discount: string; // Changed to string to handle "23,00%" format
    categoryName: string;
    startDate: string;
    endDate: string;
  };
}

export interface PersonalPromotionMessage extends WebSocketIncomingMessage {
  type: 'personal_promotion';
  userId: number;
  promotion: {
    id: number;
    name: string;
    discount: string; // Changed to string to handle "23,00%" format
    category: string; // Backend sends "category" not "categoryName"
  };
}

export interface OrderStatusNotificationMessage extends WebSocketIncomingMessage {
  type: 'order_status_notification';
  data: {
    notificationType: string;
    title: string;
    userId: number;
    message: string;
    orderId: number;
  };
}