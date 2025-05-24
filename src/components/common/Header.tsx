import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/store';
import { useLocation, useNavigate } from 'react-router-dom';
import { clearToken } from '../../store/slices/userSlice';

const hideOnRoutes = ['/auth', '/'];

const Header = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { isAuthenticated } = useAppSelector(state => state.user);
  const { pathname } = useLocation();

  if (!isAuthenticated || hideOnRoutes.includes(pathname)) {
    return null;
  }

  const handleLogout = () => {
    dispatch(clearToken());
    navigate('/auth');
  }

  return (
    <header style={{ 
      background: "linear-gradient(135deg, #cc444b 0%, #a9383e 100%)",
      top: 0,
      zIndex: 1000,
    }}>
      <div className="container py-3">
        <div className="d-flex justify-content-between align-items-center">
          <Link to="/" className="text-decoration-none">
            <h1 className="fs-4 fw-bold m-0" style={{ letterSpacing: "0.03em" }}>
              <span style={{ color: "#fff" }}>JugandoAndo</span>
            </h1>
          </Link>
          
          <nav className="d-flex align-items-center gap-4">
            <Link
              to="/dashboard"
              className="text-decoration-none fw-semibold"
              style={{ 
                color: pathname.includes('/dashboard') ? '#ffffff' : '#ffebec',
                borderBottom: pathname.includes('/dashboard') ? '2px solid #fff' : '2px solid transparent',
                paddingBottom: '2px',
                transition: "all 0.3s ease" 
              }}
            >
              <i className="bi bi-house-door me-1"></i>
              Inicio
            </Link>
            
            <Link
              to="/profile"
              className="btn fw-semibold px-4 py-2"
              style={{ 
                backgroundColor: "#ffffff",
                color: "#cc444b",
                borderRadius: '999px', 
                letterSpacing: '0.5px',
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
                transition: "all 0.3s ease",
                border: "none"
              }}
            >
              <i className="bi bi-person me-1"></i>
              Mi perfil
            </Link>

            <button
              className="btn fw-semibold px-4 py-2"
              style={{ 
                backgroundColor: "#ffffff",
                color: "#cc444b",
                borderRadius: '999px', 
                letterSpacing: '0.5px',
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
                transition: "all 0.3s ease",
                border: "none"
              }}
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Cerrar sesión
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;