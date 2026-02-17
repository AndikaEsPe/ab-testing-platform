import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { testsAPI } from '../services/api';
import TestList from '../components/Dashboard/TestList';

function DashboardPage() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTests = useCallback(async () => {
    try {
      const response = await testsAPI.getAll();
      setTests(response.data.data);
    } catch (error) {
      console.error('Error fetching tests:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this test?')) return;
    try {
      await testsAPI.delete(id);
      fetchTests();
    } catch (error) {
      console.error('Error deleting test:', error);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await testsAPI.updateStatus(id, newStatus);
      fetchTests();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading tests...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">A/B Tests Dashboard</h1>
        <p className="page-subtitle">Manage and monitor your experiments</p>
      </div>

      <div className="page-actions">
        <Link to="/create" className="btn btn-primary new-test-btn">+ Create New Test</Link>
      </div>

      <TestList
        tests={tests}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}

export default DashboardPage;