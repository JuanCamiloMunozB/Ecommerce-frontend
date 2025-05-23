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
            <Link
            to="/dashboard"
            className="btn btn-accent fw-semibold px-4 py-2 shadow-sm"
            style={{ borderRadius: '999px', letterSpacing: '0.5px' }}
            >
            Inicio
            </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
