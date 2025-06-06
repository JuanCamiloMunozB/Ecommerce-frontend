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

export interface CategoryTrendDTO {
  categoryId: number;
  categoryName: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  growthRate: number;
  marketShare: number;
}

export interface TimePeriodSalesDTO {
  period: string;
  date: string;
  totalSales: number;
  totalOrders: number;
  uniqueCustomers: number;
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
    discountPercentage: number;
    categoryName: string;
    isActive: boolean;
  };
}

export interface PersonalPromotionMessage extends WebSocketIncomingMessage {
  type: 'personal_promotion';
  data: {
    id: number;
    name: string;
    discountPercentage: number;
    categoryName: string;
    isActive: boolean;
    userId: number;
  };
}

export interface PersonalizedPromotionsRequestedMessage extends WebSocketIncomingMessage {
  type: 'personalized_promotions_requested';
  promotions: {
    id: number;
    name: string;
    discountPercentage: number;
    categoryName: string;
    isActive: boolean;
  }[];
}

export interface OrderStatusNotificationMessage extends WebSocketIncomingMessage {
  type: 'order_status_notification';
  data: {
    orderId: number;
    userId: number;
    status: string;
    previousStatus?: string;
    message: string;
    timestamp: number;
  };
}

// Reports Interfaces
export interface SalesReportDTO {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  shippingOption: string;
  deliveryStatus: string;
}

export interface ProductSalesReportDTO {
  productId: number;
  productName: string;
  categoryName: string;
  quantitySold: number;
  totalRevenue: number;
  imageUrl: string;
  currentPrice: number;
}

export interface CategoryTrendDTO {
  categoryName: string;
  totalSales: number;
  totalRevenue: number;
  salesByDate: Record<string, number>;
  topProducts: ProductSalesReportDTO[];
}

export interface ReportsState {
  salesReport: SalesReportDTO[];
  topProducts: ProductSalesReportDTO[];
  lowProducts: ProductSalesReportDTO[];
  categoryTrends: CategoryTrendDTO[];
  loading: boolean;
  error: string | null;
}

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

// Order interfaces
export interface Order {
  id: number;
  userId: number;
  products: OrderProduct[];
  totalAmount: number;
  orderDate: string;
  status: string;
  shippingAddress: string;
  paymentMethod: string;
  statusHistory: OrderStatusHistory[];
  paymentMethodId: number;
  shippingOptionId: number;
  totalPrice: number;
}

export interface OrderProduct {
  id: number;
  name?: string;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl?: string;
  price?: number;
}

export interface OrderStatusHistory {
  status: string;
  timestamp: string;
  note?: string;
}

export interface CartState {
  items: CartItemWithProductDetails[];
  totalItems: number;
  totalAmount: number;
  loading: boolean;
  error: string | null;
}

export interface UserState {
  token: string | null;
  isAuthenticated: boolean;
  roles: string[];
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}


export interface ShippingOption {
  id: number;
  name: string;
  price: number;
}

export interface PaymentMethodData {
  id: number;
  name: string;
}

export interface DeliveryStatusData {
  id: number;
  name: string;
}

export interface OrderStatusData {
  id: number;
  deliveryStatusId: number;
  date: string;
  statusName: string;
}

export interface OrderProductData {
  id: number;
  quantity: number;
  name?: string; // Make optional to match OrderProduct
  price?: number; // Make optional to match OrderProduct
  imageUrl: string;
}

export interface OrderWithStatus {
  id: number;
  userId: number;
  products: OrderProductData[];
  totalPrice: number;
  orderDate: string;
  paymentMethodId: number;
  shippingOptionId: number;
  // Remove conflicting properties from base Order interface
  totalAmount?: number;
  status?: string;
  shippingAddress?: string;
  statusHistory?: OrderStatusData[];
  currentStatus?: DeliveryStatusData;
  paymentMethod?: PaymentMethodData;
  shippingOption?: ShippingOption;
  statusUpdatedDate?: string;
  subtotal?: number;
  discountAmount?: number;
  appliedPromotions?: PromotionData[];
  subtotalBeforeDiscount?: number;
  discountPercentage?: number;
}

export interface PromotionData {
  id: number;
  name: string;
  promotionName?: string;
  discountPercentage: number;
  categoryName: string;
  affectedProductIds?: number[];
  originalAmount?: number;
  discountAmount?: number;
  finalAmount?: number;
}
export interface CreateOrderRequest {
  orderDate?: string;
  products: {
    productId: number;
    quantity: number;
  }[];
  shippingAddress?: string;
  paymentMethod?: string;
  totalAmount?: number;
  totalPrice?: number;
  userId?: number;
  paymentMethodId?: number;
  shippingOptionId?: number;
}

// Update these to be objects instead of string unions
export interface OrderStatus {
  id: number;
  deliveryStatusId: number;
  date: string;
}

export interface DeliveryStatus {
  id: number;
  name: string;
}

// Cart interfaces
export interface CartState {
  items: CartItemWithProductDetails[];
  totalItems: number;
  totalAmount: number;
}

// User interfaces
export interface UserProfile {
  id: number;
  username: string;
  email: string;
  address?: string;
  shoppingCartId: number;
  notificationsIds: number[];
  ordersIds: number[];
  rolesIds: number[];
}

// Notification interfaces
export interface NotificationItem {
  id: string;
  type: 'promotion' | 'personal_promotion' | 'system' | 'order' | 'product';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  data?: unknown;
  priority?: 'low' | 'medium' | 'high';
}

export interface NotificationsState {
  notifications: NotificationItem[];
  unreadCount: number;
  webSocket: {
    connected: boolean;
    connecting: boolean;
    error: string | null;
    activeConnections: number;
  };
}

// WebSocket message interfaces
export interface PersonalPromotionMessage {
  userId: number;
  timestamp: number;
  promotion: {
    id: number;
    name: string;
    discount: string;
    category: string;
  };
}