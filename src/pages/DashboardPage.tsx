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
import type { ProductFilters } from '../types/interfaces';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

const DashboardPage = () => {
  const { roles, token } = useAppSelector(state => state.user);
  const dispatch = useAppDispatch();
  const products = useAppSelector(state => state.products.list);

  const [categories, setCategories] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [filters, setFilters] = useState<ProductFilters>({
    categoryId: undefined,
    availabilityId: undefined,
    minPrice: '',
    maxPrice: '',
    name: '',
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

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

  if (!token) {
    return (
      <div className="container-fluid d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="text-center">
          <i className="bi bi-person-x fs-1 text-muted"></i>
          <p className="mt-3">Sesión no válida</p>
          <p className="text-muted">Por favor, inicia sesión.</p>
        </div>
      </div>
    );
  }

  console.log('products', products);
  return (
    <>
      <Header />
      <main className="flex-grow-1 py-4">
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
      </main>
      <Footer />
    </>
  );
};

export default DashboardPage;