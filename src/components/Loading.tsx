export default function Loading() {
    return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="text-center">
        <div className="spinner-border" style={{ color: "#cc444b" }} role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando aplicación...</p>
      </div>
    </div>
  );
}