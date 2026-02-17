import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { testsAPI, analyticsAPI } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import MetricsOverview from '../components/Analytics/MetricsOverview';
import VariantTable from '../components/Analytics/VariantTable';
import ConversionChart from '../components/Analytics/ConversionChart';
import TimeSpentChart from '../components/Analytics/TimeSpentChart';
import ClickHeatmap from '../components/Analytics/ClickHeatmap';
import config from '../config';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

function TestDetailsPage() {
  const { id } = useParams();
  const [test, setTest] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTestData = useCallback(async () => {
    try {
      const [testRes, analyticsRes] = await Promise.all([
        testsAPI.getById(id),
        analyticsAPI.getTestAnalytics(id),
      ]);
      setTest(testRes.data.data);
      setAnalytics(analyticsRes.data.data);
    } catch (error) {
      console.error('Error fetching test data:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTestData();
  }, [fetchTestData]);

  if (loading) return <div className="loading">Loading analytics...</div>;
  if (!test || !analytics) return <div className="loading">Test not found</div>;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <Link to="/" className="back-link">← Back to Dashboard</Link>
        <h1 className="page-title">{test.name}</h1>
        <p className="page-subtitle">{test.description}</p>
        <span className={`status-badge status-${test.status}`}>{test.status}</span>
      </div>

      {/* Metrics cards */}
      <MetricsOverview variants={analytics.variants} />

      {/* Detailed table */}
      <VariantTable variants={analytics.variants} />

      {/* Charts row */}
      <div className="grid grid-2">
        <ConversionChart variants={analytics.variants} />
        <TimeSpentChart variants={analytics.variants} />
      </div>

      {/* Click heatmap */}
      <ClickHeatmap variants={analytics.variants} />

      {/* Integration code */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Integration Code</h3>
        </div>
        <p className="code-description">
          Add this to your website. Variant names in your conditional logic must match the names above.
        </p>
        <pre className="code-block">
{`<!-- Load the SDK -->
<script src="${config.backendUrl}/sdk/ab-test.js"></script>

<script>
  const abTest = new ABTestSDK('${test._id}', {
    apiUrl: '${config.apiUrl}'
  });

  // SDK auto-tracks pageview + session duration.
  // Get assigned variant name:
  abTest.getVariant().then(variantName => {
    ${test.variants.map((v) => `// "${v.name}" (${v.weight}% traffic)`).join('\n    ')}

    if (variantName === '${test.variants[0]?.name || 'Control'}') {
      // Render control / original design
    } else {
      // Render test variant
    }
  });

  // Track conversions when user completes your goal
  function onGoalComplete() {
    abTest.trackConversion({ eventName: 'goal', value: 1 });
  }
</script>`}
        </pre>
      </div>
    </div>
  );
}

export default TestDetailsPage;