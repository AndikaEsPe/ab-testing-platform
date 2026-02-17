import React, { useState } from 'react';
import api from '../services/api';


// LoginPage
// Simple login form. Sends username + password to POST /api/auth/login.
function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { username, password });
      const { token, username: user } = response.data;

      // Store token, api.js interceptor will attach it to all future requests
      localStorage.setItem('ab_auth_token', token);
      localStorage.setItem('ab_auth_user', user);

      onLogin(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">📊 AB Testing Platform</h1>
        <p className="login-subtitle">Sign in to manage your experiments</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="form-input"
              placeholder="admin"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {process.env.REACT_APP_API_URL?.includes('localhost') && (
          <p className="login-hint">
            💡 Dev mode: default credentials are <code>admin</code> / <code>admin123</code>
          </p>
        )}
      </div>
    </div>
  );
}

export default LoginPage;