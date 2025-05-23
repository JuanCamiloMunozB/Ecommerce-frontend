import { useAppSelector } from '../../hooks/store';
import ClientDashboard from '../../components/dashboard/ClientDashboard';
import AdminDashboard from '../../components/dashboard/AdminDashboard';
import { useEffect, useState } from 'react';
import {
  getCategories,
  getAvailabilities,
  getFilteredProducts,
} from '../../services/productService';

type Filters = {
  categoryId?: number;
  availabilityId?: number;
  minPrice: string;
  maxPrice: string;
  name: string;
};

const DashboardPage = () => {
  const { roles } = useAppSelector(state => state.user);
  console.log('Roles:', roles);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availabilities, setAvailabilities] = useState([]);
  const [filters, setFilters] = useState<Filters>({
    categoryId: undefined,
    availabilityId: undefined,
    minPrice: '',
    maxPrice: '',
    name: '',
  });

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
      setProducts(data);
    };
    fetchProducts();
  }, [filters]);

  const setCategoryFilter = (categoryId?: number) =>
    setFilters(prev => ({ ...prev, categoryId }));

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
