import React from 'react';
import { Bar } from 'react-chartjs-2';

function ConversionChart({ variants }) {
  if (!variants || variants.length === 0) return null;

  const chartData = {
    labels: variants.map((v) => v.variantName),
    datasets: [
      {
        label: 'Page Views',
        data: variants.map((v) => v.pageviews),
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2,
      },
      {
        label: 'Clicks',
        data: variants.map((v) => v.clicks),
        backgroundColor: 'rgba(237, 137, 54, 0.6)',
        borderColor: 'rgba(237, 137, 54, 1)',
        borderWidth: 2,
      },
      {
        label: 'Conversions',
        data: variants.map((v) => v.conversions),
        backgroundColor: 'rgba(72, 187, 120, 0.6)',
        borderColor: 'rgba(72, 187, 120, 1)',
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: 'Views, Clicks & Conversions by Variant',
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.parsed.y.toLocaleString()}`,
        },
      },
    },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Conversion Funnel</h3>
      </div>
      <div className="chart-container">
        <Bar data={chartData} options={chartOptions} />
      </div>
    </div>
  );
}

export default ConversionChart;