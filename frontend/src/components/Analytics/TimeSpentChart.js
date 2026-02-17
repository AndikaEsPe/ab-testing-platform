import React from 'react';
import { Pie } from 'react-chartjs-2';

function TimeSpentChart({ variants }) {
  if (!variants || variants.length === 0) return null;

  const chartData = {
    labels: variants.map((v) => v.variantName),
    datasets: [
      {
        label: 'Avg Time Spent (seconds)',
        data: variants.map((v) => Math.round(v.avgTimeSpent || 0)),
        backgroundColor: [
          'rgba(102, 126, 234, 0.7)',
          'rgba(245, 101, 101, 0.7)',
          'rgba(72, 187, 120, 0.7)',
          'rgba(237, 137, 54, 0.7)',
          'rgba(159, 122, 234, 0.7)',
          'rgba(66, 153, 225, 0.7)',
        ],
        borderColor: [
          'rgba(102, 126, 234, 1)',
          'rgba(245, 101, 101, 1)',
          'rgba(72, 187, 120, 1)',
          'rgba(237, 137, 54, 1)',
          'rgba(159, 122, 234, 1)',
          'rgba(66, 153, 225, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right' },
      title: {
        display: true,
        text: 'Average Time Spent (seconds)',
        font: { size: 16, weight: 'bold' },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed || 0;
            const min = Math.floor(value / 60);
            const sec = value % 60;
            return `${context.label}: ${min}m ${sec}s (${value}s total)`;
          },
        },
      },
    },
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Engagement Time</h3>
      </div>
      <div className="chart-container">
        <Pie data={chartData} options={chartOptions} />
      </div>
      <div className="time-breakdown">
        {variants.map((variant) => (
          <div key={variant.variantId} className="time-breakdown-item">
            <span className="time-label">{variant.variantName}:</span>
            <span>
              {Math.floor((variant.avgTimeSpent || 0) / 60)}m{' '}
              {Math.round((variant.avgTimeSpent || 0) % 60)}s
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TimeSpentChart;