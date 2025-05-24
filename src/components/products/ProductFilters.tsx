import React from 'react';

interface ProductFiltersProps {
  title: string;
  filters: any;
  categories: any[];
  activeCategory: number | undefined;
  availabilities: any[];
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleCategoryClick: (categoryId?: number) => void;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({
  title,
  filters,
  categories,
  activeCategory,
  availabilities,
  handleInputChange,
  handleCategoryClick
}) => {
  return (
    <div className="h-100 p-4" style={{ 
      backgroundColor: "#ffffff", 
      borderRight: "1px solid #ffebec",
      minHeight: "calc(100vh - 56px)"
    }}>
      <h4 className="section-title mb-4 pb-2 border-bottom">
        <span style={{ color: "#cc444b", fontWeight: 800, fontFamily:'Poppins' }}>{title}</span>
      </h4>

      {/* Category Selection */}
      <div className="mb-4">
        <h5 className="mb-3 fw-bold" style={{ color: "#cc444b", fontFamily:'Poppins'  }}>
          <i className="bi bi-list me-2"></i>
          Categorías
        </h5>
        <ul className="list-unstyled categories-list ps-2">
          <li className="mb-2">
            <button 
              className={`category-btn w-100 text-start p-2 border-0 ${activeCategory === undefined ? 'active' : ''}`} 
              onClick={() => handleCategoryClick(undefined)}
              style={{
                backgroundColor: activeCategory === undefined ? "#fff0f1" : "#ffffff",
                color: activeCategory === undefined ? "#cc444b" : "#000000",
                transition: "all 0.2s ease",
                borderLeft: activeCategory === undefined ? "3px solid #cc444b" : "3px solid transparent",
              }}
            >
              <i className="bi bi-grid me-2"></i>
              Todos los productos
            </button>
          </li>
          
          {categories.map((cat: any) => (
            <li className="mb-2" key={cat.id}>
              <button 
                className={`category-btn w-100 text-start p-2 border-0 ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat.id)}
                style={{
                  backgroundColor: activeCategory === cat.id ? "#fff0f1" : "#ffffff",
                  color: activeCategory === cat.id ? "#cc444b" : "#000000",
                  transition: "all 0.2s ease",
                  borderLeft: activeCategory === cat.id ? "3px solid #cc444b" : "3px solid transparent",
                }}
              >
                <i className="bi bi-tag me-2"></i>
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="my-4 border-top pt-4">
        <h5 className="mb-3 fw-bold" style={{ color: "#cc444b", fontFamily:'Poppins'  }}>
          <i className="bi bi-funnel me-2"></i>
          Filtros
        </h5>
      
        {/* Name Filter */}
        {/* <div className="mb-3">
          <label className="form-label small" style={{ color: "#cc444b" }}>Nombre del producto</label>
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              <i className="bi bi-search" style={{ color: "#cc444b" }}></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Buscar por nombre"
              name="name"
              value={filters.name || ''}
              onChange={handleInputChange}
              style={{ transition: "box-shadow 0.3s ease" }}
              onFocus={(e) => e.target.style.boxShadow = "0 0 0 0.2rem rgba(204, 68, 75, 0.15)"}
              onBlur={(e) => e.target.style.boxShadow = ""}
            />
          </div>
        </div> */}
      
        {/* Price Range */}
        <div className="mb-3">
          <label className="form-label small" style={{ color: "#cc444b" }}>Rango de precios</label>
          <div className="d-flex">
            <div className="input-group me-2">
              <span className="input-group-text bg-white border-end-0">
                <span style={{ color: "#cc444b" }}>$</span>
              </span>
              <input
                type="number"
                className="form-control border-start-0"
                placeholder="Min"
                name="minPrice"
                value={filters.minPrice || ''}
                onChange={handleInputChange}
                style={{ transition: "box-shadow 0.3s ease" }}
                onFocus={(e) => e.target.style.boxShadow = "0 0 0 0.2rem rgba(204, 68, 75, 0.15)"}
                onBlur={(e) => e.target.style.boxShadow = ""}
              />
            </div>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <span style={{ color: "#cc444b" }}>$</span>
              </span>
              <input
                type="number"
                className="form-control border-start-0"
                placeholder="Max"
                name="maxPrice"
                value={filters.maxPrice || ''}
                onChange={handleInputChange}
                style={{ transition: "box-shadow 0.3s ease" }}
                onFocus={(e) => e.target.style.boxShadow = "0 0 0 0.2rem rgba(204, 68, 75, 0.15)"}
                onBlur={(e) => e.target.style.boxShadow = ""}
              />
            </div>
          </div>
        </div>
      
        {/* Availability */}
        <div className="mb-4">
          <label className="form-label small" style={{ color: "#cc444b" }}>Disponibilidad</label>
          <select
            className="form-select"
            name="availabilityId"
            value={filters.availabilityId || ''}
            onChange={handleInputChange}
            style={{ transition: "box-shadow 0.3s ease" }}
            onFocus={(e) => e.target.style.boxShadow = "0 0 0 0.2rem rgba(204, 68, 75, 0.15)"}
            onBlur={(e) => e.target.style.boxShadow = ""}
          >
            <option value="">Todas las disponibilidades</option>
            {availabilities.map((a: any) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
      
        {/* Clear Filters Button */}
        <div className="mt-4 pt-2 border-top">
          <button 
            className="btn btn-sm w-100" 
            style={{
              backgroundColor: "#cc444b",
              color: "#ffffff",
              border: "none",
              transition: "all 0.2s ease",
              boxShadow: "0 2px 4px rgba(204, 68, 75, 0.25)"
            }}
            onClick={() => {
              // Clear all filters
              handleInputChange({ target: { name: 'name', value: '' } } as any);
              handleInputChange({ target: { name: 'minPrice', value: '' } } as any);
              handleInputChange({ target: { name: 'maxPrice', value: '' } } as any);
              handleInputChange({ target: { name: 'availabilityId', value: '' } } as any);
              handleCategoryClick(undefined);
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "#a9383e";
              e.currentTarget.style.boxShadow = "0 4px 8px rgba(204, 68, 75, 0.3)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "#cc444b";
              e.currentTarget.style.boxShadow = "0 2px 4px rgba(204, 68, 75, 0.25)";
            }}
          >
            <i className="bi bi-x-circle me-2"></i>
            Limpiar filtros
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;