import { useAppSelector, useAppDispatch } from '../hooks/store';
import ClientDashboard from '../components/dashboard/ClientDashboard';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import { useCallback, useEffect, useState } from 'react';
import {
  getCategories,
  getAvailabilities,
  getFilteredProducts,
} from '../services/productService';
import { setProducts } from '../store/slices/productsSlice';
import { getUserProfile } from '../services/userProfileService';
import { setUserProfile } from '../store/slices/userSlice';
import type { ProductFilters } from '../types/interfaces';

const DashboardPage = () => {
  const { roles, token, profile } = useAppSelector(state => state.user);
  const dispatch = useAppDispatch();
  const products = useAppSelector(state => state.products.list);

  const [categories, setCategories] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [profileLoading, setProfileLoading] = useState(false);
  const [filters, setFilters] = useState<ProductFilters>({
    categoryId: undefined,
    availabilityId: undefined,
    minPrice: '',
    maxPrice: '',
    name: '',
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Cargar perfil del usuario si no está cargado
  useEffect(() => {
    const ensureProfileLoaded = async () => {
      if (token && !profile) {
        setProfileLoading(true);
        try {
          const userIdFromStorage = localStorage.getItem('userId');
          if (userIdFromStorage) {
            const userProfile = await getUserProfile(parseInt(userIdFromStorage));
            dispatch(setUserProfile(userProfile));
          } else {
            console.warn('No se encontró userId en localStorage');
          }
        } catch (error) {
          console.error('Error loading profile in dashboard:', error);
        } finally {
          setProfileLoading(false);
        }
      }
    };

    ensureProfileLoaded();
  }, [token, profile, dispatch]);

  const refreshProducts = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [cats, avs] = await Promise.all([
          getCategories(),
          getAvailabilities(),
        ]);
        setCategories(cats);
        setAvailabilities(avs);
      } catch (error) {
        console.error('Error fetching filters:', error);
      }
    };
    fetchFilters();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getFilteredProducts({
          ...filters,
          minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
          maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
        });
        dispatch(setProducts(data));
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, [filters, refreshTrigger, dispatch]);

  const setCategoryFilter = (categoryId?: number) =>
    setFilters(prev => ({ ...prev, categoryId }));

  // Mostrar loading si el perfil se está cargando
  if (profileLoading) {
    return (
      <div className="container-fluid d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="text-center">
          <div className="spinner-border" style={{ color: "#cc444b" }} role="status">
            <span className="visually-hidden">Cargando perfil...</span>
          </div>
          <p className="mt-3">Cargando información del usuario...</p>
        </div>
      </div>
    );
  }

  // Mostrar mensaje si no hay perfil después de intentar cargar
  if (token && !profile && !profileLoading) {
    return (
      <div className="container-fluid d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="text-center">
          <i className="bi bi-person-x fs-1 text-muted"></i>
          <p className="mt-3">No se pudo cargar la información del usuario</p>
          <p className="text-muted">Por favor, inicia sesión nuevamente.</p>
        </div>
      </div>
    );
  }

  console.log('products', products);
  return (
    <div className="container-fluid">
      {roles.includes('admin') ? (
        <AdminDashboard
          products={products}
          categories={categories}
          availabilities={availabilities}
          filters={filters}
          setFilters={setFilters}
          setCategoryFilter={setCategoryFilter}
          refreshProducts={refreshProducts}
        />
      ) : (
        <ClientDashboard
          products={products}
          categories={categories}
          availabilities={availabilities}
          filters={filters}
          setFilters={setFilters}
          setCategoryFilter={setCategoryFilter}
        />
      )}
    </div>
  );
};

export default DashboardPage;