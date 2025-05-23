const ProductDetail = ({ product, isAdmin }: { product: any; isAdmin?: boolean }) => {
  return (
    <div className="card h-100 shadow-sm">
      <img
        src={product.imageUrl}
        alt={product.name}
        className="card-img-top"
        style={{ objectFit: 'cover', height: '200px' }}
      />
      <div className="card-body">
        <h5 className="card-title text-accent">{product.name}</h5>
        <p className="card-text small">{product.description}</p>
        <p className="fw-bold">${product.price.toLocaleString()}</p>
        <p className="text-muted">Stock: {product.stock}</p>

        {isAdmin && (
          <div className="mt-3 d-flex justify-content-between">
            <button className="btn btn-outline-dark btn-sm">Editar</button>
            <button className="btn btn-outline-danger btn-sm">Eliminar</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
