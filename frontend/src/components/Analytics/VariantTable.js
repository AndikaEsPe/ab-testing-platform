import React from 'react';

function VariantTable({ variants }) {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Variant Performance</h3>
      </div>
      <div className="table-wrapper">
        <table className="analytics-table">
          <thead>
            <tr className="table-header-row">
              <th className="table-header-cell">Variant</th>
              <th className="table-header-cell-right">Page Views</th>
              <th className="table-header-cell-right">Unique Visitors</th>
              <th className="table-header-cell-right">Clicks</th>
              <th className="table-header-cell-right">Conversions</th>
              <th className="table-header-cell-right">Conv. Rate</th>
              <th className="table-header-cell-right">Avg. Time (s)</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((variant) => (
              <tr key={variant.variantId} className="table-body-row">
                <td className="table-cell-bold">{variant.variantName}</td>
                <td className="table-cell-right">{variant.pageviews}</td>
                <td className="table-cell-right">{variant.uniqueVisitors}</td>
                <td className="table-cell-right">{variant.clicks}</td>
                <td className="table-cell-right">{variant.conversions}</td>
                <td className="table-cell-highlight">{variant.conversionRate}%</td>
                <td className="table-cell-right">{Math.round(variant.avgTimeSpent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default VariantTable;