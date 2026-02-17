import React from 'react';

function MetricsOverview({ variants }) {
  if (!variants || variants.length === 0) {
    return (
      <div className="card">
        <p className="no-data-message">
          No data available yet. Start driving traffic to see metrics!
        </p>
      </div>
    );
  }

  return (
    <div className="metrics-grid">
      {variants.map((variant) => (
        <div key={variant.variantId} className="metric-card">
          <div className="metric-label">{variant.variantName}</div>
          <div className="metric-value">{variant.conversionRate}%</div>
          <div className="metric-details">
            {variant.conversions} / {variant.uniqueVisitors} converted
          </div>
          <div className="metric-stats">
            <span>{variant.pageviews} views</span>
            <span>{variant.clicks} clicks</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default MetricsOverview;