
const Footer = () => {
  return (
    <footer className="footer mt-5 py-4 border-top text-center small bg-light">
      <div className="container">
        <p className="mb-2 text-muted">&copy; 2025 JugandoAndo. Todos los derechos reservados.</p>
        <div className="d-flex justify-content-center gap-4">
          <a href="#" className="text-accent text-decoration-none fw-semibold">Términos</a>
          <a href="#" className="text-accent text-decoration-none fw-semibold">Privacidad</a>
          <a href="#" className="text-accent text-decoration-none fw-semibold">Contacto</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
