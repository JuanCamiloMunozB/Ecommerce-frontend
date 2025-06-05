import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ProductPerformanceDTO {
  productId: number;
  productName: string;
  categoryName: string;
  totalQuantitySold: number;
  totalRevenue: number;
  averageOrderValue: number;
  uniqueCustomers: number;
  stockLevel: number;
}

interface ProductsChartProps {
  productsData: ProductPerformanceDTO[];
}

const ProductsChart: React.FC<ProductsChartProps> = ({ productsData }) => {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Rendimiento de Productos - Top 10',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: string | number) {
            return '$' + Number(value).toLocaleString();
          }
        }
      }
    }
  };

  const labels = productsData.map(product => product.productName);

  const data = {
    labels,
    datasets: [
      {
        label: 'Ingresos Totales',
        data: productsData.map(product => product.totalRevenue),
        backgroundColor: 'rgba(204, 68, 75, 0.5)',
        borderColor: 'rgba(204, 68, 75, 1)',
        borderWidth: 1,
      },
      {
        label: 'Cantidad Vendida',
        data: productsData.map(product => product.totalQuantitySold * 1000), // Scale for visibility
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  if (productsData.length === 0) {
    return (
      <div className="text-center py-5 text-muted">
        <i className="bi bi-bar-chart fs-1 mb-3 d-block"></i>
        No hay datos de productos para mostrar
      </div>
    );
  }

  return <Bar options={options} data={data} />;
};

export default ProductsChart;
