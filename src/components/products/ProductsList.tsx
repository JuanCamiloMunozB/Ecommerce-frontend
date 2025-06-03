import ProductItem from './ProductItem';
import PromotionsBanner from '../promotions/PromotionsBanner';
import type { ProductsListProps } from '../../types/interfaces';

interface ProductsListWithPromotionsProps extends ProductsListProps {
  activeCategory?: number;
  activeCategoryName?: string;
}

const ProductsList = ({ 
  products, 
  isAdmin, 
  refreshProducts,
  categories,
  availabilities,
  refreshCart,
  activeCategory,
  activeCategoryName
}: ProductsListWithPromotionsProps) => {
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

  // Obtener el nombre de la categoría activa
  const getCategoryName = () => {
    if (!activeCategory || !categories) return undefined;
    const category = categories.find(cat => cat.id === activeCategory);
    return category?.name;
  };

  const categoryName = activeCategoryName || getCategoryName();

  if (products.length === 0) {
    return (
      <div>
        {/* Mostrar banner siempre (para admin y cliente) */}
        <PromotionsBanner 
          categoryId={activeCategory} 
          categoryName={categoryName}
          isAdmin={isAdmin}
          categories={categories}
          onPromotionCreated={refreshProducts}
        />
        
        <div className="text-center py-5">
          <i className="bi bi-search fs-1 text-muted"></i>
          <p className="mt-3">No se encontraron productos que coincidan con los filtros aplicados.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Banner de promociones - para admin y cliente */}
      <PromotionsBanner 
        categoryId={activeCategory} 
        categoryName={categoryName}
        isAdmin={isAdmin}
        categories={categories}
        onPromotionCreated={refreshProducts}
      />

      {/* Lista de productos */}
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
    </div>
  );
};

export default ProductsList;