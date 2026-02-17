import React from 'react';
import TestCard from './TestCard';

function TestList({ tests, onDelete, onStatusChange }) {
  if (tests.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <h2 className="empty-state-title">No tests yet</h2>
        <p className="empty-state-text">
          Create your first A/B test to start tracking user behavior and optimizing your website.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-2">
      {tests.map((test) => (
        <TestCard
          key={test._id}
          test={test}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
}

export default TestList;