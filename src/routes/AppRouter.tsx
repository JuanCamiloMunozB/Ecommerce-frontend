import { Route, Routes } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import HomePage from '../pages/HomePage';
import AuthPage from '../pages/AuthPage';
import DashboardPage from '../pages/DashboardPage';


const AppRouter = () => {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<HomePage />} />
      <Route path="/auth" element={<AuthPage />} />
      

      {/* Rutas protegidas para clientes */}
      <Route element={<PrivateRoute allowedRoles={['client', 'admin']} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>

      {/* Rutas protegidas solo para admin */}
      <Route element={<PrivateRoute allowedRoles={['admin']} />}>
        
      </Route>

      {/* Ruta 404 */}
      <Route path="*" element={<div>Página no encontrada</div>} />
    </Routes>
  );
};

export default AppRouter;