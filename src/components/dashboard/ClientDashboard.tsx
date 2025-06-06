import { useState, useEffect, useCallback } from 'react';
import ProductsList from '../products/ProductsList';
import ProductFilters from '../products/ProductFilters';
import CartList from '../cart/CartList';
import OrdersList from '../order/OrderList';
import { Tabs, Tab } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../hooks/store';
import { getMyCart } from '../../services/cartService';
import { setCartItems, setCartLoading, setCartError } from '../../store/slices/cartSlice';
import type { ClientDashboardProps } from '../../types/interfaces';
import UserProfile from '../profile/UserProfile';
import PromotionsTab from '../promotions/PromotionsTab';

const PAGE_SIZE = 6;

const ClientDashboard = ({
  products,
  categories,
  availabilities,
  filters,
  setFilters,
  setCategoryFilter,
}: ClientDashboardProps) => {
  const [page, setPage] = useState(0);
  const [activeCategory, setActiveCategory] = useState<number | undefined>(undefined);
  const [activeTab, setActiveTab] = useState('products');
  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  const paginatedProducts = products.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  
  const dispatch = useAppDispatch();
  const cartTotalItems = useAppSelector(state => state.cart.totalItems);

  const fetchCart = useCallback(async () => {
    dispatch(setCartLoading(true));
    try {
      const cartData = await getMyCart();
      dispatch(setCartItems(cartData || []));
      dispatch(setCartError(null));
    } catch (error) {
      console.error('Error fetching cart:', error);
      dispatch(setCartError('Error al cargar el carrito'));
    } finally {
      dispatch(setCartLoading(false));
    }
  }, [dispatch]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value || undefined,
    });
    setPage(0);
  };

  const handleCategoryClick = (categoryId?: number) => {
    setCategoryFilter(categoryId);
    setActiveCategory(categoryId);
    setPage(0);
  };

  const handleTabChange = (tabKey: string | null) => {
    if (tabKey) setActiveTab(tabKey);
  };

  // Obtener el nombre de la categoría activa
  const getActiveCategoryName = () => {
    if (!activeCategory) return undefined;
    const category = categories.find(cat => cat.id === activeCategory);
    return category?.name;
  };

  // Estilos para las pestañas
  const getTabStyle = (tabKey: string) => {
    return {
      color: activeTab === tabKey ? "#cc444b" : "#333333",
      fontWeight: activeTab === tabKey ? 600 : 400,
      padding: "0.75rem 1.25rem",
      display: "flex",
      alignItems: "center",
      transition: "all 0.2s ease"
    };
  };
  
  // Estilo para el contenedor de pestañas
  const tabsContainerStyle = {
    borderBottom: "1px solid #eee",
    position: "relative" as const
  };

  return (
    <div className="container-fluid p-0">
      <div style={tabsContainerStyle}>
        <Tabs
          activeKey={activeTab}
          onSelect={handleTabChange}
          className="mb-0"
          variant="tabs"
        >
          <Tab 
            eventKey="products" 
            title={
              <span style={getTabStyle("products")}>
                <i className="bi bi-shop me-2"></i>
                Catálogo de productos
              </span>
            }
          />
          <Tab 
            eventKey="cart" 
            title={
              <span style={getTabStyle("cart")}>
                <i className="bi bi-cart me-2"></i>
                Mi carrito
                {cartTotalItems > 0 && (
                  <span className="badge rounded-pill ms-2" style={{ backgroundColor: "#cc444b" }}>
                    {cartTotalItems}
                  </span>
                )}
              </span>
            }
          />          <Tab 
            eventKey="orders" 
            title={
              <span style={getTabStyle("orders")}>
                <i className="bi bi-bag-check me-2"></i>
                Mis órdenes
              </span>
            }
          />
          <Tab 
            eventKey="promotions" 
            title={
              <span style={getTabStyle("promotions")}>
                <i className="fas fa-gift me-2"></i>
                Promociones
              </span>
            }
          />
          <Tab
            eventKey="profile" 
            title={
              <span style={getTabStyle("profile")}>
                <i className="bi bi-person me-2"></i>
                Mi perfil
              </span>
            }
          />
        </Tabs>
      </div>

      {activeTab === "products" && (
        <div className="row mt-4">
          <div className="col-md-3">
            <ProductFilters 
              title="Filtrar productos"
              filters={filters}
              categories={categories}
              activeCategory={activeCategory}
              availabilities={availabilities}
              handleInputChange={handleInputChange}
              handleCategoryClick={handleCategoryClick}
            />
          </div>

          <div className="col-md-9">
            <h4 className="mb-4" style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
              Catálogo de productos
              {activeCategory && (
                <span className="text-muted fw-normal ms-2" style={{ fontSize: "1rem" }}>
                  • {getActiveCategoryName()}
                </span>
              )}
            </h4>
            
            <ProductsList 
              products={paginatedProducts} 
              refreshCart={fetchCart}
              categories={categories}
              availabilities={availabilities}
              activeCategory={activeCategory}
              activeCategoryName={getActiveCategoryName()}
            />

            <div className="mt-4 d-flex justify-content-center gap-3">
              <button 
                className="btn" 
                style={{
                  border: "1px solid #cc444b",
                  color: page === 0 ? "#bbbbbb" : "#cc444b",
                  backgroundColor: "#ffffff",
                  borderColor: page === 0 ? "#dddddd" : "#cc444b",
                  transition: "all 0.2s ease"
                }}
                onClick={() => setPage(page - 1)} 
                disabled={page === 0}
              >
                <i className="bi bi-chevron-left me-1"></i>
                Atrás
              </button>
              
              <button 
                className="btn" 
                style={{
                  border: "1px solid #cc444b",
                  color: page >= totalPages - 1 ? "#bbbbbb" : "#cc444b",
                  backgroundColor: "#ffffff",
                  borderColor: page >= totalPages - 1 ? "#dddddd" : "#cc444b",
                  transition: "all 0.2s ease"
                }}
                onClick={() => setPage(page + 1)} 
                disabled={page >= totalPages - 1}
              >
                Siguiente
                <i className="bi bi-chevron-right ms-1"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "cart" && (
        <div className="row mt-4">
          <div className="col-md-9 mx-auto">
            <h4 className="mb-4" style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
              Mi carrito de compras
            </h4>
            <CartList refreshCart={fetchCart} />
          </div>
        </div>
      )}      {activeTab === "orders" && (
        <div className="row mt-4">
          <div className="col-12">
            <h4 className="mb-4" style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
              Mis órdenes
            </h4>
            <OrdersList />
          </div>
        </div>
      )}

      {activeTab === "promotions" && (
        <div className="row mt-4">
          <div className="col-12">
            <PromotionsTab />
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <div className="mt-4">
          <UserProfile />
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;