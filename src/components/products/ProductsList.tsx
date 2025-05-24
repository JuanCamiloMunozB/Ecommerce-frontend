import ProductItem from './ProductItem';

interface ProductsListProps {
  products: any[];
  isAdmin?: boolean;
  refreshProducts?: () => void;
  categories?: any[];
  availabilities?: any[];
}

const ProductsList = ({ 
  products, 
  isAdmin, 
  refreshProducts,
  categories,
  availabilities
}: ProductsListProps) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-search fs-1 text-muted"></i>
        <p className="mt-3">No se encontraron productos que coincidan con los filtros aplicados.</p>
      </div>
    );
  }

  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      {products.map((product) => (
        <div key={product.id} className="col">
          <ProductItem 
            product={product} 
            isAdmin={isAdmin}
            refreshProducts={refreshProducts}
            categories={categories}
            availabilities={availabilities}
          />
        </div>
      ))}
    </div>
  );
};

export default ProductsList;