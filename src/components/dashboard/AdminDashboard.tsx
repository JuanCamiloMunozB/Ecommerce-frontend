import { useState } from 'react';
import ProductsList from '../products/ProductsList';
import ProductFilters from '../products/ProductFilters';
import AddProductModal from '../products/AddProductModal';

const PAGE_SIZE = 6;

const AdminDashboard = ({
  products,
  categories,
  availabilities,
  filters,
  setFilters,
  setCategoryFilter,
  refreshProducts,
}: any) => {
  const [page, setPage] = useState(0);
  const [activeCategory, setActiveCategory] = useState<number | undefined>(undefined);
  const [showAddModal, setShowAddModal] = useState(false);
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

  return (
    <div className="row" style={{ backgroundColor: "#ffffff" }}>
      <aside className="col-md-3 p-0">
        <ProductFilters 
          title="Filtrar productos"
          filters={filters}
          categories={categories}
          activeCategory={activeCategory}
          availabilities={availabilities}
          handleInputChange={handleInputChange}
          handleCategoryClick={handleCategoryClick}
        />
      </aside>

      <main className="col-md-9 p-4" style={{ backgroundColor: "#ffffff" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 style={{ color: "#cc444b", fontWeight: "600" }}>
            Catálogo de productos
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
        
        {showAddModal && 
          <AddProductModal 
            show={showAddModal} 
            onHide={() => setShowAddModal(false)} 
            categories={categories}
            availabilities={availabilities}
            refreshProducts={refreshProducts}
          />
        }
      </main>
    </div>
  );
};

export default AdminDashboard;