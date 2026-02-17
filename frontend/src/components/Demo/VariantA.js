import React from 'react';

// Has NO knowledge of the AB testing platform internals
// Only uses the abTest SDK instance to track interactions
function VariantA({ abTest }) {
  const handleCTAClick = () => {
    if (!abTest) return;
    const el = document.getElementById('cta-button-a');
    if (el) abTest.trackClick(el);
    abTest.trackConversion({ eventName: 'cta_click', value: 1 });
    alert('✅ Conversion tracked! Check the analytics dashboard.');
  };

  return (
    <div className="demo-variant variant-a">
      <h1>Welcome to Our Amazing Product! 🚀</h1>
      <p>
        Experience the future of productivity with our revolutionary platform.
        Join thousands of satisfied customers who have transformed their workflow.
      </p>
      <button id="cta-button-a" className="btn btn-variant-a" data-ab-track="hero-cta" onClick={handleCTAClick}>
        Get Started Free
      </button>
      <div className="feature-grid">
        <div className="feature-item">
          <div className="feature-icon">⚡</div>
          <h3 className="feature-title">Lightning Fast</h3>
          <p className="feature-description">Built for speed</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">🔒</div>
          <h3 className="feature-title">Secure</h3>
          <p className="feature-description">Bank-level security</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">💎</div>
          <h3 className="feature-title">Premium</h3>
          <p className="feature-description">Top-tier quality</p>
        </div>
      </div>
    </div>
  );
}

export default VariantA;