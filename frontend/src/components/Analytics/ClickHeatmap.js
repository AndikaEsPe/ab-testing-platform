import React from 'react';

function ClickHeatmap({ variants }) {
  if (!variants || variants.length === 0) return null;

  const variantsWithCTR = variants.map((v) => ({ ...v, ctr: v.clickThroughRate || 0 }));
  const sorted = [...variantsWithCTR].sort((a, b) => b.ctr - a.ctr);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  const getBarClass = (variant) => {
    if (variant.variantId === best.variantId) return 'progress-bar-fill progress-bar-best';
    if (variant.variantId === worst.variantId && variants.length > 1)
      return 'progress-bar-fill progress-bar-worst';
    return 'progress-bar-fill progress-bar-default';
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Click-Through Rates</h3>
      </div>

      <div className="heatmap-container">
        {variantsWithCTR.map((variant) => {
          const isBest = variant.variantId === best.variantId;
          const isWorst = variant.variantId === worst.variantId && variants.length > 1;

          return (
            <div key={variant.variantId} className="heatmap-variant">
              <div className="heatmap-header">
                <div className="variant-info-flex">
                  <span className="variant-label">{variant.variantName}</span>
                  {isBest && <span className="badge-best">Best</span>}
                  {isWorst && <span className="badge-needs-work">Needs Work</span>}
                </div>
                <span className="metric-value-large">{variant.ctr.toFixed(2)}%</span>
              </div>
              <div className="progress-bar-container">
                <div className={getBarClass(variant)} style={{ width: `${Math.min(variant.ctr * 2, 100)}%` }} />
              </div>
              <div className="heatmap-stats">
                <span>{variant.clicks} clicks</span>
                <span>{variant.pageviews} views</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="insights-box">
        <h4 className="insights-title">💡 Insights</h4>
        <ul className="insights-list">
          <li>
            <strong>{best.variantName}</strong> has the highest CTR at {best.ctr.toFixed(2)}%
          </li>
          {variants.length > 1 && (
            <li>Difference: {(best.ctr - worst.ctr).toFixed(2)}% between best and worst</li>
          )}
        </ul>
      </div>
    </div>
  );
}

export default ClickHeatmap;