import { Link } from 'react-router-dom';
import dragonImage from '../assets/images/dragon.jpg';
import ogreImage from '../assets/images/ogre.jpg';
import monopolyImage from '../assets/images/monopoly.jpg';
import './HomePage.css';

const HomePage = () => {
  return (
    <div className="home-page">
      <main className="hero-banner container-fluid py-5">
        <div className="container text-center">
          <div className="row justify-content-center align-items-center mb-5 gx-4">
            {[dragonImage, monopolyImage, ogreImage].map((imgSrc, idx) => (
              <div key={idx} className="col-12 col-sm-6 col-md-4 mb-4">
                <img
                  src={imgSrc}
                  alt={`Miniatura ${idx}`}
                  className="img-fluid rounded shadow-lg hero-img"
                />
              </div>
            ))}
          </div>
          <h1 className="section-title display-4 fw-bold mb-3">¡Descubre tu próximo juego favorito!</h1>
          <p className="lead mb-4">
            Miniaturas, aventuras y herramientas de modelismo para verdaderos estrategas.
          </p>
          <Link to="/register" className="btn btn-accent btn-lg px-4 rounded-pill shadow">
            <i className="bi bi-stars me-2"></i> Explorar ahora
          </Link>
        </div>
      </main>

      <section className="features-section container mt-5">
        <h3 className="section-title text-center mb-4">¿Qué encontrarás aquí?</h3>
        <div className="row g-4 justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="card-feature p-4 text-center shadow rounded h-100">
              <i className="bi bi-dice-5-fill fs-1 text-accent mb-3"></i>
              <h5 className="fw-bold text-accent mb-2">Juegos de Mesa</h5>
              <p className="mb-0">
                Títulos para todos los gustos: clásicos, modernos, cooperativos y competitivos. ¡Perfectos para tu próxima partida!
              </p>
            </div>
          </div>
          <div className="col-md-5 col-lg-4">
            <div className="card-feature p-4 text-center shadow rounded h-100">
              <i className="bi bi-brush fs-1 text-accent mb-3"></i>
              <h5 className="fw-bold text-accent mb-2">Pintura y Modelismo</h5>
              <p className="mb-0">
                Dale vida a tus ejércitos con pinturas especializadas, pinceles de precisión y sets de iniciación.
              </p>
            </div>
          </div>
        </div>
      </section>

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
    </div>
  );
};

export default HomePage;
