import ProductItem from './ProductItem';
import type { ProductsListProps } from '../../types/interfaces';

const ProductsList = ({ 
  products, 
  isAdmin, 
  refreshProducts,
  categories,
  availabilities,
  refreshCart
}: ProductsListProps) => {
  // Función para construir la URL completa de la imagen
  const getImageUrl = (imageUrl: string) => {    
    
    // Si ya es una URL completa (http/https), la devolvemos tal como está
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    
    // Si es una ruta relativa del servidor, construimos la URL completa
    if (imageUrl.startsWith('/uploads/')) {
      return `${import.meta.env.VITE_API_BASE_URL}${imageUrl}`;
    }
    
    return imageUrl;
  };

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
            refreshCart={refreshCart}
            getImageUrl={getImageUrl}
          />
        </div>
      ))}
    </div>
  );
};

export default ProductsList;