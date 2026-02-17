import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import TestDetailsPage from './pages/TestDetailsPage';
import CreateTestPage from './pages/CreateTestPage';
import DemoPage from './pages/DemoPage';
import LoginPage from './pages/LoginPage';
import api from './services/api';
import './App.css';

function App() {
  // Auth state; null means "still checking", false means "not logged in"
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  // On mount: check if we have a stored token that's still valid
  useEffect(() => {
    const token = localStorage.getItem('ab_auth_token');
    if (token) {
      // Verify token with backend
      api.get('/auth/verify')
        .then((res) => {
          setUser(res.data.user?.username || localStorage.getItem('ab_auth_user'));
        })
        .catch(() => {
          // Token expired or invalid; clear it
          localStorage.removeItem('ab_auth_token');
          localStorage.removeItem('ab_auth_user');
          setUser(false);
        })
        .finally(() => setAuthChecked(true));
    } else {
      setUser(false);
      setAuthChecked(true);
    }
  }, []);

  const handleLogin = (username) => {
    setUser(username);
  };

  const handleLogout = () => {
    localStorage.removeItem('ab_auth_token');
    localStorage.removeItem('ab_auth_user');
    setUser(false);
  };

  // Still checking auth; show nothing (prevents flash of login page)
  if (!authChecked) {
    return <div className="loading">Loading...</div>;
  }

  // Not logged in; show login page
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Logged in; show the app
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="app">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-brand">
              📊 AB Testing Platform
            </Link>
            <div className="nav-links">
              <Link to="/" className="nav-link">Dashboard</Link>
              <Link to="/create" className="nav-link">Create Test</Link>
              <Link to="/demo" className="nav-link">Demo</Link>
              <button onClick={handleLogout} className="nav-logout">
                Logout
              </button>
            </div>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/test/:id" element={<TestDetailsPage />} />
            <Route path="/create" element={<CreateTestPage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;