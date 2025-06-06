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

interface ProductSalesReportDTO {
  productId: number;
  productName: string;
  categoryName: string;
  quantitySold: number;
  totalRevenue: number;
  imageUrl: string;
  currentPrice: number;
}

interface TopProductsChartProps {
  productsData: ProductSalesReportDTO[];
}

const TopProductsChart: React.FC<TopProductsChartProps> = ({ productsData }) => {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Top 5 Productos Más Vendidos',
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

export default TopProductsChart;
