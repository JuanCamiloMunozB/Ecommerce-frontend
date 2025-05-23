import { Link } from 'react-router-dom';
import { useAppSelector } from '../../hooks/store';
import { useLocation } from 'react-router-dom';

const hideOnRoutes = ['/auth', '/'];

const Header = () => {
  const { isAuthenticated } = useAppSelector(state => state.user);
  const { pathname } = useLocation();

  if (!isAuthenticated || hideOnRoutes.includes(pathname)) {
    return null;
  }

  return (
    <header className="bg-light border-bottom py-3">
      <div className="container d-flex justify-content-between align-items-center">
        <Link to="/" className="text-decoration-none fs-4 fw-bold text-accent">JugandoAndo</Link>
        <nav className="d-flex gap-3">
          <Link to="/" className="text-dark text-decoration-none">Inicio</Link>
          <Link to="/auth" className="text-dark text-decoration-none">Mi cuenta</Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
