import { useState } from 'react';
import ProductsList from '../products/ProductsList';
import ProductFilters from '../products/ProductFilters';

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
        <h4 className="mb-4" style={{ color: "#cc444b", fontWeight: "600" }}>
          Catálogo de productos
        </h4>
        
        <ProductsList 
          products={paginatedProducts}
          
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
      </main>
    </div>
  );
};

export default ClientDashboard;