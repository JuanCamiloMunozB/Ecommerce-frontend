import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './hooks/store';
import { rehydrateUser } from './store/slices/userSlice';
import { addTokenInterceptor } from './services/axiosService';
import axiosInstance from './services/axiosService';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import AppRouter from './routes/AppRouter';

function App() {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector(state => state.user);

  useEffect(() => {
    // Rehidratar el usuario cuando la app se carga
    dispatch(rehydrateUser());
    
    // Configurar interceptor de axios si hay token
    if (token) {
      addTokenInterceptor(axiosInstance);
    }
  }, [dispatch, token]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1 py-4">
        <AppRouter />
      </main>
      <Footer />
    </div>
  );
}

export default App;