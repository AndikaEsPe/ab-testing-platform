import React, { useEffect, useState, useRef, useCallback } from 'react';
import VariantA from '../components/Demo/VariantA';
import VariantB from '../components/Demo/VariantB';
import config from '../config';
import api from '../services/api';

const DEMO_TEST_NAME = 'Demo Test';

function DemoPage() {
  const [variant, setVariant] = useState(null);
  const [abTest, setAbTest] = useState(null);
  const [testId, setTestId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const initRef = useRef(false);

  // ── Initialization ─────────────────────────────────────────────
  const initializeDemoTest = useCallback(async () => {
    // Guard against React.StrictMode double-invocation
    if (initRef.current) return;
    initRef.current = true;

    try {
      setLoading(true);
      setError(null);

      // 1. Get or create the demo test (same as a user creating via dashboard)
      const demoTest = await getOrCreateDemoTest();
      if (!demoTest) throw new Error('Failed to get or create demo test');
      setTestId(demoTest._id);

      // 2. Load the SDK script — exactly how a real website would
      await loadSDK();

      // 3. Init SDK with test ID — this is what users do on their site
      const sdk = new window.ABTestSDK(demoTest._id, {
        apiUrl: config.apiUrl,
        autoTrack: false,
      });
      await sdk.initialize();

      setAbTest(sdk);
      setVariant(sdk.variant);
      setLoading(false);
    } catch (err) {
      console.error('Error initializing demo:', err);
      setError(err.message);
      setLoading(false);
      initRef.current = false; // allow retry
    }
  }, []);

  useEffect(() => {
    initializeDemoTest();
  }, [initializeDemoTest]);

  // ── SDK Loader ─────────────────────────────────────────────────
  const loadSDK = () =>
    new Promise((resolve, reject) => {
      if (window.ABTestSDK) return resolve();
      const script = document.createElement('script');
      script.src = config.sdkUrl;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed to load SDK from ${config.sdkUrl}`));
      document.head.appendChild(script);
    });

  // ── Demo test CRUD ─────────────────────────────────────────────
  const getOrCreateDemoTest = async () => {
    // Check stored ID first
    const storedId = localStorage.getItem('demo_test_id');
    if (storedId) {
      try {
        const res = await fetch(`${config.apiUrl}/tests/${storedId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.data.status === 'running') return data.data;
        }
      } catch { /* fall through */ }
      localStorage.removeItem('demo_test_id');
    }

    // Search for existing running demo test
    try {
      const res = await fetch(`${config.apiUrl}/tests`);
      if (res.ok) {
        const data = await res.json();
        const existing = data.data.find((t) => t.name === DEMO_TEST_NAME && t.status === 'running');
        if (existing) {
          localStorage.setItem('demo_test_id', existing._id);
          return existing;
        }
      }
    } catch { /* fall through */ }

    // Create new demo test — uses api instance (has auth token) because
    // POST /api/tests is a protected route (requireAuth middleware)
    const res = await api.post('/tests', {
      name: DEMO_TEST_NAME,
      description: 'Interactive demo showing how the SDK works on a real page',
      status: 'running',
      variants: [
        { name: 'Variant A', description: 'Purple gradient design', weight: 50 },
        { name: 'Variant B', description: 'Pink gradient design', weight: 50 },
      ],
    });

    if (!res.data?.data) throw new Error(`Failed to create demo test. Backend running on ${config.backendUrl}?`);
    localStorage.setItem('demo_test_id', res.data.data._id);
    return res.data.data;
  };

  // ── Actions ────────────────────────────────────────────────────
  const handleSwitchVariant = () => {
    if (!testId) return;
    localStorage.removeItem(`ab_variant_${testId}`);
    localStorage.removeItem(`ab_variant_name_${testId}`);
    sessionStorage.removeItem(`ab_session_${testId}`);
    initRef.current = false;
    window.location.reload();
  };

  const handleResetDemo = async () => {
    try {
      if (testId) await api.delete(`/events/test/${testId}`);
    } catch { /* best effort */ }
    localStorage.removeItem('demo_test_id');
    if (testId) {
      localStorage.removeItem(`ab_variant_${testId}`);
      localStorage.removeItem(`ab_variant_name_${testId}`);
      sessionStorage.removeItem(`ab_session_${testId}`);
    }
    initRef.current = false;
    window.location.reload();
  };

  // ── Render: Loading ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="loading">
        <p>Initializing demo...</p>
        <p className="form-hint">Loading SDK from: {config.sdkUrl}</p>
      </div>
    );
  }

  // ── Render: Error ──────────────────────────────────────────────
  if (error) {
    return (
      <div className="card">
        <h3 className="card-title error-title">❌ Failed to Load Demo</h3>
        <p className="page-subtitle">{error}</p>
        <div className="button-group button-group-spaced">
          <button onClick={() => { initRef.current = false; initializeDemoTest(); }} className="btn btn-primary">Try Again</button>
          <button onClick={handleResetDemo} className="btn btn-secondary">Reset Everything</button>
        </div>
        <div className="troubleshoot-box">
          <strong>💡 Troubleshooting:</strong>
          <ul className="troubleshoot-list">
            <li>Backend URL: <code>{config.backendUrl}</code></li>
            <li>Start backend: <code>cd backend && npm run dev</code></li>
            <li>Health check: <code>curl {config.backendUrl}/health</code></li>
          </ul>
        </div>
      </div>
    );
  }

  if (!variant || !abTest) {
    return (
      <div className="card">
        <p className="no-data-message">No variant assigned.</p>
        <button onClick={() => { initRef.current = false; initializeDemoTest(); }} className="btn btn-primary">Retry</button>
      </div>
    );
  }

  // ── Render: Main ───────────────────────────────────────────────
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Live Demo</h1>
        <p className="page-subtitle">
          This page simulates a real website using the AB Testing SDK.
          You're viewing: <strong>{variant}</strong>
        </p>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">🔧 Demo Controls</h3>
        </div>
        <p className="card-description">
          <strong>Switch Variant</strong> re-randomizes your assignment (keeps analytics).
          <strong> Reset Demo</strong> wipes all analytics data and starts fresh.
        </p>
        <div className="button-group">
          <button onClick={handleSwitchVariant} className="btn btn-primary">🔄 Switch Variant</button>
          <button onClick={handleResetDemo} className="btn btn-danger">🗑 Reset Demo (Clears Analytics)</button>
        </div>
      </div>

      {/* Live variant — rendered via SDK exactly as a user's site would */}
      {variant === 'Variant A' ? <VariantA abTest={abTest} /> : <VariantB abTest={abTest} />}

      {/* What's tracked */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">📡 What's Being Tracked</h3>
        </div>
        <div className="tracking-list">
          <p>✅ <strong>Pageview</strong> — auto-tracked by SDK on load</p>
          <p>✅ <strong>Clicks</strong> — tracked via <code>abTest.trackClick(element)</code></p>
          <p>✅ <strong>Conversions</strong> — tracked via <code>abTest.trackConversion()</code></p>
          <p>✅ <strong>Session duration</strong> — auto-tracked when you leave the page</p>
        </div>
        <p className="card-description">
          Try it: Click the CTA above, then go to <a href="/" className="inline-link">Dashboard</a> →
          "Demo Test" → View Analytics
        </p>
      </div>

      {/* Actual SDK code running on this page */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">🧑‍💻 SDK Code Running on This Page</h3>
        </div>
        <p className="code-description">
          This is the exact code a real website would use. The SDK is loaded from{' '}
          <code>{config.sdkUrl}</code>
        </p>
        <pre className="code-block">
{`<!-- 1. Load SDK (in <head> or before your scripts) -->
<script src="${config.sdkUrl}"></script>

<script>
  // 2. Initialize with your Test ID
  const abTest = new ABTestSDK('${testId}', {
    apiUrl: '${config.apiUrl}'
  });

  // 3. SDK auto-tracks: pageview + session duration
  //    Get assigned variant name:
  abTest.getVariant().then(name => {
    if (name === 'Variant A') {
      // Render variant A content
    } else {
      // Render variant B content
    }
  });

  // 4. Track clicks on your CTA
  document.getElementById('cta').addEventListener('click', () => {
    abTest.trackClick(document.getElementById('cta'));
  });

  // 5. Track conversions
  abTest.trackConversion({
    eventName: 'cta_click',
    value: 1
  });
</script>`}
        </pre>
      </div>

      {/* Collapsible Quick Guide */}
      <div className="card">
        <div className="card-header card-header-clickable" onClick={() => setShowGuide(!showGuide)}>
          <h3 className="card-title">📖 Quick Guide: How to Use This Platform</h3>
          <span className="toggle-icon">{showGuide ? '▾' : '▸'}</span>
        </div>

        {showGuide && (
          <div className="guide-content">
            <h4 className="guide-heading">Step 1: Create a Test</h4>
            <p>
              Go to <a href="/create" className="inline-link">Create Test</a> and define your
              variants with names and traffic weights (must total 100%). Set test to "Running".
            </p>

            <h4 className="guide-heading">Step 2: Get Your Test ID</h4>
            <p>
              After creating, the Test ID is in the URL: <code>/test/YOUR_TEST_ID</code>.
              Also shown in the integration code snippet on the analytics page.
            </p>

            <h4 className="guide-heading">Step 3: Add SDK to Your Website</h4>
            <p>Add one script tag — you only need this single file, not the whole project:</p>
            <pre className="code-block code-small">
{`<script src="${config.sdkUrl}"></script>`}
            </pre>

            <h4 className="guide-heading">Step 4: Initialize & Branch</h4>
            <pre className="code-block code-small">
{`const ab = new ABTestSDK('YOUR_TEST_ID', {
  apiUrl: '${config.apiUrl}'
});

ab.getVariant().then(name => {
  // 'name' matches what you entered in Create Test
  if (name === 'Control') showOriginal();
  else showNewDesign();
});`}
            </pre>

            <h4 className="guide-heading">Step 5: Track Conversions</h4>
            <pre className="code-block code-small">
{`ab.trackConversion({ eventName: 'signup', value: 1 });`}
            </pre>

            <h4 className="guide-heading">Step 6: View Results</h4>
            <p>
              Go to <a href="/" className="inline-link">Dashboard</a> → your test → View Analytics.
              Compare conversion rates across variants.
            </p>

            <div className="guide-notes">
              <strong>Important:</strong>
              <ul className="guide-notes-list">
                <li>Tests must be <strong>"Running"</strong> to record events</li>
                <li>Users see the same variant consistently (stored in localStorage)</li>
                <li>The SDK works from any website — configure CORS on the backend for your domain</li>
                <li>For production, self-host <code>ab-test.js</code> on your own CDN</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DemoPage;