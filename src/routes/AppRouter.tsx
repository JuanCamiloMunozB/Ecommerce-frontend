import { Route, Routes } from 'react-router-dom';
// import PrivateRoute from './PrivateRoute';
import HomePage from '../pages/tsx/HomePage';
import AuthPage from '../pages/tsx/AuthPage';


const AppRouter = () => {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<HomePage />} />
      <Route path="/auth" element={<AuthPage />} />
      

      {/* Rutas protegidas para clientes */}
      {/* <Route element={<PrivateRoute allowedRoles={['user', 'admin']} />}>
      </Route> */}

      {/* Rutas protegidas solo para admin */}
      {/* <Route element={<PrivateRoute allowedRoles={['admin']} />}>
      </Route> */}

      {/* Ruta 404 */}
      <Route path="*" element={<div>Página no encontrada</div>} />
    </Routes>
  );
};

export default AppRouter;