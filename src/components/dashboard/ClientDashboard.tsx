import { useState } from 'react';
import ProductsList from '../products/ProductsList';
import ProductFilters from '../products/ProductFilters';
import { Tabs, Tab } from 'react-bootstrap';

const PAGE_SIZE = 6;

const ClientDashboard = ({
  products,
  categories,
  availabilities,
  filters,
  setFilters,
  setCategoryFilter,
}: any) => {
  const [page, setPage] = useState(0);
  const [activeCategory, setActiveCategory] = useState<number | undefined>(undefined);
  const [activeTab, setActiveTab] = useState('products');
  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  const paginatedProducts = products.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters((prev: any) => ({
      ...prev,
      [e.target.name]: e.target.value || undefined,
    }));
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
    position: "relative" as "relative" 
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
            eventKey="orders" 
            title={
              <span style={getTabStyle("orders")}>
                <i className="bi bi-bag-check me-2"></i>
                Mis órdenes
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
            </h4>
            
            <ProductsList products={paginatedProducts} />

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

      {activeTab === "orders" && (
        <div className="mt-4 p-3">
          {/* Contenido de la pestaña de órdenes activas */}
          <h4 style={{ color: "#cc444b", fontWeight: "800", fontFamily: "Poppins" }}>
            Mis órdenes activas
          </h4>
          
          
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;