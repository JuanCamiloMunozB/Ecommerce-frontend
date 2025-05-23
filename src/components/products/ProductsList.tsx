import ProductDetail from './ProductDetail';

const ProductsList = ({ products, isAdmin }: { products: any[]; isAdmin?: boolean }) => {
  if (!products.length) return <p>No se encontraron productos.</p>;

  return (
    <div className="row g-4">
      {products.map((product, i) => (
        <div className="col-md-4" key={i}>
          <ProductDetail product={product} isAdmin={isAdmin} />
        </div>
      ))}
    </div>
  );
};

export default ProductsList;
