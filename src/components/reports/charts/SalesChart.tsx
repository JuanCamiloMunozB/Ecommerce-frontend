import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface SalesData {
  orderId: number;
  orderDate: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  paymentMethod: string;
  shippingOption: string;
  deliveryStatus: string;
}

interface SalesChartProps {
  salesData: SalesData[];
}

const SalesChart: React.FC<SalesChartProps> = ({ salesData }) => {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Tendencia de Ventas',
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

  // Group sales by date and sum amounts
  const salesByDate = salesData.reduce((acc, sale) => {
    const date = sale.orderDate;
    acc[date] = (acc[date] || 0) + sale.totalAmount;
    return acc;
  }, {} as Record<string, number>);

  const labels = Object.keys(salesByDate).sort();
  const data = {
    labels,
    datasets: [
      {
        label: 'Ventas Diarias',
        data: labels.map(date => salesByDate[date]),
        borderColor: 'rgba(204, 68, 75, 1)',
        backgroundColor: 'rgba(204, 68, 75, 0.2)',
        tension: 0.1,
      },
    ],
  };

  if (salesData.length === 0) {
    return (
      <div className="text-center py-5 text-muted">
        <i className="bi bi-graph-up fs-1 mb-3 d-block"></i>
        No hay datos de ventas para mostrar
      </div>
    );
  }

  return <Line options={options} data={data} />;
};

export default SalesChart;
