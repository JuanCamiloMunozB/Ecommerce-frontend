import { Route, Routes } from 'react-router-dom';
// import PrivateRoute from './PrivateRoute';
import HomePage from '../pages/HomePage';

const AppRouter = () => {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<HomePage />} />
      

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