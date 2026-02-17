import React from 'react';
import CreateTestForm from '../components/CreateTest/CreateTestForm';

function CreateTestPage() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Create New A/B Test</h1>
        <p className="page-subtitle">Set up a new experiment to test different variants</p>
      </div>
      <CreateTestForm />
    </div>
  );
}

export default CreateTestPage;