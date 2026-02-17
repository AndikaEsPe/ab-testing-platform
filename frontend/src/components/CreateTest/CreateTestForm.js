import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { testsAPI } from '../../services/api';
import config from '../../config';

function CreateTestForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetUrl: '',
    variants: [
      { name: 'Control', description: 'Original version', weight: 50 },
      { name: 'Variant A', description: 'Test version', weight: 50 },
    ],
  });

  const totalWeight = formData.variants.reduce((sum, v) => sum + v.weight, 0);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleVariantChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.variants];
      updated[index] = {
        ...updated[index],
        [field]: field === 'weight' ? (parseInt(value, 10) || 0) : value,
      };
      return { ...prev, variants: updated };
    });
  };

  const addVariant = () => {
    const letter = String.fromCharCode(65 + formData.variants.length - 1);
    setFormData((prev) => ({
      ...prev,
      variants: [...prev.variants, { name: `Variant ${letter}`, description: '', weight: 50 }],
    }));
  };

  const removeVariant = (index) => {
    if (formData.variants.length <= 2) return;
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) return setError('Test name is required');
    if (formData.variants.length < 2) return setError('At least 2 variants are required');
    if (totalWeight !== 100) return setError(`Total weight must equal 100% (currently ${totalWeight}%)`);

    setLoading(true);
    try {
      const response = await testsAPI.create(formData);
      navigate(`/test/${response.data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating test. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="card">
        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label className="form-label">Test Name *</label>
            <input
              type="text" name="name" className="form-input"
              value={formData.name} onChange={handleChange}
              placeholder="e.g., Homepage Hero CTA Test"
              required disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description" className="form-textarea"
              value={formData.description} onChange={handleChange}
              placeholder="Describe what you're testing and your hypothesis..."
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Target URL (Optional)</label>
            <input
              type="url" name="targetUrl" className="form-input"
              value={formData.targetUrl} onChange={handleChange}
              placeholder="https://example.com/page-to-test"
              disabled={loading}
            />
            <small className="form-hint">The page where this test will run</small>
          </div>

          <div className="form-group">
            <div className="form-header">
              <label className="form-label">Variants * (Total: {totalWeight}%)</label>
              {totalWeight !== 100 && <span className="warning-text">⚠ Must equal 100%</span>}
            </div>

            <div className="variant-list">
              {formData.variants.map((variant, index) => (
                <div key={index} className="variant-box">
                  <div className="variant-box-header">
                    <strong className="variant-number">
                      Variant {index + 1}
                      {index === 0 && <span className="variant-control-label">(Control)</span>}
                    </strong>
                    {formData.variants.length > 2 && (
                      <button type="button" onClick={() => removeVariant(index)}
                        className="btn btn-danger btn-small" disabled={loading}>
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="variant-fields">
                    <div>
                      <label className="field-label">Name *</label>
                      <input type="text" className="form-input" value={variant.name}
                        onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                        required disabled={loading} />
                    </div>
                    <div>
                      <label className="field-label">Description</label>
                      <input type="text" className="form-input" value={variant.description}
                        onChange={(e) => handleVariantChange(index, 'description', e.target.value)}
                        placeholder="What's different?" disabled={loading} />
                    </div>
                    <div>
                      <label className="field-label">Weight %</label>
                      <input type="number" className="form-input" value={variant.weight}
                        onChange={(e) => handleVariantChange(index, 'weight', e.target.value)}
                        min="0" max="100" required disabled={loading} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button type="button" onClick={addVariant}
              className="btn btn-secondary btn-small" disabled={loading}>
              + Add Variant
            </button>
            <small className="form-hint">
              Traffic is split according to weights. Equal weights = equal split.
            </small>
          </div>

          <div className="form-footer">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Test'}
            </button>
            <button type="button" onClick={() => navigate('/')}
              className="btn btn-secondary" disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Variant mapping guide */}
      <div className="card guide-card">
        <h3 className="card-title">💡 How Variant Mapping Works</h3>
        <div className="guide-content">
          <p><strong>1.</strong> Create your test here with variant names and weights.</p>
          <p><strong>2.</strong> Copy the <strong>Test ID</strong> from the analytics page URL after creating.</p>
          <p><strong>3.</strong> In your website, use the SDK to branch on the assigned variant name:</p>
          <pre className="code-block code-small">
{`<script src="${config.sdkUrl}"></script>
<script>
  const ab = new ABTestSDK('YOUR_TEST_ID', {
    apiUrl: '${config.apiUrl}'
  });

  ab.getVariant().then(name => {
    // 'name' matches exactly what you entered above
    if (name === 'Control') showOriginal();
    else showNewDesign();
  });

  // Track conversions
  ab.trackConversion({ eventName: 'signup', value: 1 });
</script>`}
          </pre>
          <p>
            The <strong>weights</strong> control traffic split. The SDK fetches weights
            from the server and randomizes client-side.
          </p>
        </div>
      </div>
    </>
  );
}

export default CreateTestForm;