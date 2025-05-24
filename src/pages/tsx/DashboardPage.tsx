import { useAppSelector, useAppDispatch } from '../../hooks/store';
import ClientDashboard from '../../components/dashboard/ClientDashboard';
import AdminDashboard from '../../components/dashboard/AdminDashboard';
import { useCallback, useEffect, useState } from 'react';
import {
  getCategories,
  getAvailabilities,
  getFilteredProducts,
} from '../../services/productService';
import { setProducts } from '../../store/slices/productsSlice';


type Filters = {
  categoryId?: number;
  availabilityId?: number;
  minPrice: string;
  maxPrice: string;
  name: string;
};

const DashboardPage = () => {
  const { roles } = useAppSelector(state => state.user);
  const dispatch = useAppDispatch();
  const products = useAppSelector(state => state.products.list);

  const [categories, setCategories] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [filters, setFilters] = useState<Filters>({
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
      const [cats, avs] = await Promise.all([
        getCategories(),
        getAvailabilities(),
      ]);
      setCategories(cats);
      setAvailabilities(avs);
    };
    fetchFilters();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      const data = await getFilteredProducts({
        ...filters,
        minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
      });
      dispatch(setProducts(data));
    };
    fetchProducts();
  }, [filters, refreshTrigger, dispatch]);

  const setCategoryFilter = (categoryId?: number) =>
    setFilters(prev => ({ ...prev, categoryId }));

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
