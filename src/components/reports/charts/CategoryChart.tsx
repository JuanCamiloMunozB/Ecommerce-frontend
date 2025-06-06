import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

interface CategoryData {
  categoryId: number;
  categoryName: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  growthRate?: number;
  marketShare?: number;
}

interface CategoryChartProps {
  categoriesData: CategoryData[];
}

const CategoryChart: React.FC<CategoryChartProps> = ({ categoriesData }) => {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
      },
      title: {
        display: true,
        text: 'Distribución por Categorías',
      },
    },
  };

  const colors = [
    'rgba(204, 68, 75, 0.8)',
    'rgba(54, 162, 235, 0.8)',
    'rgba(255, 206, 86, 0.8)',
    'rgba(75, 192, 192, 0.8)',
    'rgba(153, 102, 255, 0.8)',
    'rgba(255, 159, 64, 0.8)',
  ];

  const data = {
    labels: categoriesData.map(category => category.categoryName),
    datasets: [
      {
        label: 'Ingresos por Categoría',
        data: categoriesData.map(category => category.totalRevenue),
        backgroundColor: colors.slice(0, categoriesData.length),
        borderColor: colors.slice(0, categoriesData.length).map(color => color.replace('0.8', '1')),
        borderWidth: 2,
      },
    ],
  };

  if (categoriesData.length === 0) {
    return (
      <div className="text-center py-5 text-muted">
        <i className="bi bi-pie-chart fs-1 mb-3 d-block"></i>
        No hay datos de categorías para mostrar
      </div>
    );
  }

  return <Pie options={options} data={data} />;
};

export default CategoryChart;
