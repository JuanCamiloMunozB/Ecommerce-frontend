import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../hooks/store';

const PrivateRoute = ({ allowedRoles }: { allowedRoles?: string[] }) => {
  const { isAuthenticated, roles } = useAppSelector(state => state.user);
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (allowedRoles && !roles.some(role => allowedRoles.includes(role))) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
