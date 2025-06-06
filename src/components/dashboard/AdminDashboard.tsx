import { useState } from 'react';
import ProductsList from '../products/ProductsList';
import ProductFilters from '../products/ProductFilters';
import AddProductModal from '../products/AddProductModal';
import UsersManagement from '../admin/UsersManagement';
import ReportsDashboard from '../reports/ReportsDashboard';
import SalesReport from '../reports/SalesReport';
import ProductsReport from '../reports/ProductsReport';
import TrendsReport from '../reports/TrendsReport';
import { Tabs, Tab, Button } from 'react-bootstrap';
import type { AdminDashboardProps } from '../../types/interfaces';

const PAGE_SIZE = 6;

const AdminDashboard = ({
  products,
  categories,
  availabilities,
  filters,
  setFilters,
  setCategoryFilter,
  refreshProducts,
}: AdminDashboardProps) => {
  const [page, setPage] = useState(0);
  const [activeCategory, setActiveCategory] = useState<number | undefined>(undefined);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [reportsView, setReportsView] = useState<'dashboard' | 'sales' | 'products' | 'trends'>('dashboard');
  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  const paginatedProducts = products.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value || undefined,
    });
    setPage(0); // Reset page on filter change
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
                <i className="bi bi-box-seam me-2"></i>
                Catálogo de productos
              </span>
            }
          />
          <Tab 
            eventKey="users" 
            title={
              <span style={getTabStyle("users")}>
                <i className="bi bi-people me-2"></i>
                Gestión de usuarios
              </span>
            }
          />
          <Tab 
            eventKey="reports" 
            title={
              <span style={getTabStyle("reports")}>
                <i className="bi bi-graph-up me-2"></i>
                Reportes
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
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
                Catálogo de productos
                {activeCategory && (
                  <span className="text-muted fw-normal ms-2" style={{ fontSize: "1rem" }}>
                    • {getActiveCategoryName()}
                  </span>
                )}
              </h4>
              <button 
                className="btn" 
                style={{
                  backgroundColor: "#cc444b",
                  color: "#ffffff",
                  borderRadius: '4px',
                  boxShadow: "0 2px 4px rgba(204, 68, 75, 0.25)",
                  transition: "all 0.2s ease"
                }}
                onClick={() => setShowAddModal(true)}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Agregar producto
              </button>
            </div>
            
            <ProductsList 
              products={paginatedProducts}
              isAdmin
              refreshProducts={refreshProducts}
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

      {activeTab === "users" && (
        <div className="mt-4">
          <UsersManagement />
        </div>
      )}

      {activeTab === "reports" && (
        <div className="mt-4">
          <div className="mb-3">
            <div className="btn-group">
              <Button
                variant={reportsView === 'dashboard' ? 'primary' : 'outline-primary'}
                onClick={() => setReportsView('dashboard')}
                style={{
                  backgroundColor: reportsView === 'dashboard' ? "#cc444b" : "transparent",
                  borderColor: "#cc444b",
                  color: reportsView === 'dashboard' ? "#ffffff" : "#cc444b"
                }}
              >
                <i className="bi bi-speedometer2 me-1"></i>
                Dashboard
              </Button>
              <Button
                variant={reportsView === 'sales' ? 'primary' : 'outline-primary'}
                onClick={() => setReportsView('sales')}
                style={{
                  backgroundColor: reportsView === 'sales' ? "#cc444b" : "transparent",
                  borderColor: "#cc444b",
                  color: reportsView === 'sales' ? "#ffffff" : "#cc444b"
                }}
              >
                <i className="bi bi-graph-up me-1"></i>
                Ventas
              </Button>
              <Button
                variant={reportsView === 'products' ? 'primary' : 'outline-primary'}
                onClick={() => setReportsView('products')}
                style={{
                  backgroundColor: reportsView === 'products' ? "#cc444b" : "transparent",
                  borderColor: "#cc444b",
                  color: reportsView === 'products' ? "#ffffff" : "#cc444b"
                }}
              >
                <i className="bi bi-box me-1"></i>
                Productos
              </Button>
              <Button
                variant={reportsView === 'trends' ? 'primary' : 'outline-primary'}
                onClick={() => setReportsView('trends')}
                style={{
                  backgroundColor: reportsView === 'trends' ? "#cc444b" : "transparent",
                  borderColor: "#cc444b",
                  color: reportsView === 'trends' ? "#ffffff" : "#cc444b"
                }}
              >
                <i className="bi bi-trending-up me-1"></i>
                Tendencias
              </Button>
            </div>
          </div>

          {reportsView === 'dashboard' && <ReportsDashboard />}
          {reportsView === 'sales' && <SalesReport />}
          {reportsView === 'products' && <ProductsReport />}
          {reportsView === 'trends' && <TrendsReport />}
        </div>
      )}
      
      {showAddModal && 
        <AddProductModal 
          show={showAddModal} 
          onHide={() => setShowAddModal(false)} 
          categories={categories}
          availabilities={availabilities}
          refreshProducts={refreshProducts}
        />
      }
    </div>
  );
};

export default AdminDashboard;