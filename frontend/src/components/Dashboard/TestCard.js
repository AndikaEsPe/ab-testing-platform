import React from 'react';
import { Link } from 'react-router-dom';

function TestCard({ test, onDelete, onStatusChange }) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{test.name}</h3>
          <span className={`status-badge status-${test.status}`}>
            {test.status}
          </span>
        </div>
      </div>

      <p className="page-subtitle">
        {test.description || 'No description provided'}
      </p>

      <div className="test-meta">
        <strong className="variant-label">Variants:</strong> {test.variants.length}
        <div className="variant-badges">
          {test.variants.map((variant) => (
            <span key={variant._id} className="variant-badge">
              {variant.name} ({variant.weight}%)
            </span>
          ))}
        </div>
      </div>

      {test.targetUrl && (
        <div className="test-meta">
          <strong>Target URL:</strong>{' '}
          <a href={test.targetUrl} target="_blank" rel="noopener noreferrer" className="test-url">
            {test.targetUrl}
          </a>
        </div>
      )}

      <div className="test-created-date">
        Created: {new Date(test.createdAt).toLocaleDateString()}
      </div>

      <div className="button-group">
        <Link to={`/test/${test._id}`} className="btn btn-primary btn-small">
          View Analytics
        </Link>

        {test.status === 'draft' && (
          <button onClick={() => onStatusChange(test._id, 'running')} className="btn btn-success btn-small">
            ▶ Start Test
          </button>
        )}

        {test.status === 'running' && (
          <button onClick={() => onStatusChange(test._id, 'paused')} className="btn btn-secondary btn-small">
            ⏸ Pause
          </button>
        )}

        {test.status === 'paused' && (
          <>
            <button onClick={() => onStatusChange(test._id, 'running')} className="btn btn-success btn-small">
              ▶ Resume
            </button>
            <button onClick={() => onStatusChange(test._id, 'completed')} className="btn btn-secondary btn-small">
              ✓ Complete
            </button>
          </>
        )}

        <button onClick={() => onDelete(test._id)} className="btn btn-danger btn-small">
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

export default TestCard;