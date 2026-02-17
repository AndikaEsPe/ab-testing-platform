import React from 'react';

// Has NO knowledge of the AB testing platform internals
// Only uses the abTest SDK instance to track interactions
function VariantB({ abTest }) {
  const handleCTAClick = () => {
    if (!abTest) return;
    const el = document.getElementById('cta-button-b');
    if (el) abTest.trackClick(el);
    abTest.trackConversion({ eventName: 'cta_click', value: 1 });
    alert('✅ Conversion tracked! Check the analytics dashboard.');
  };

  return (
    <div className="demo-variant variant-b">
      <h1>Transform Your Workflow Today! ✨</h1>
      <p>
        Discover the power of seamless collaboration and efficiency.
        Start your journey with us now and unlock your potential!
      </p>
      <button id="cta-button-b" className="btn btn-variant-b" data-ab-track="hero-cta" onClick={handleCTAClick}>
        Try It Now →
      </button>
      <div className="feature-grid">
        <div className="feature-item">
          <div className="feature-icon">🎯</div>
          <h3 className="feature-title">Focused</h3>
          <p className="feature-description">Stay on target</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">🚀</div>
          <h3 className="feature-title">Powerful</h3>
          <p className="feature-description">Enterprise-grade</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">🌟</div>
          <h3 className="feature-title">Amazing</h3>
          <p className="feature-description">Love what you do</p>
        </div>
      </div>
    </div>
  );
}

export default VariantB;