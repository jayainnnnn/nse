import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './KiteLogin.css';

const KiteLogin = ({ onAuthChange }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [apiKey] = useState('psh8upjjdhvmfqan');
  const [apiSecret] = useState('eew6bqyh6n6ud4nm81i4z6g4lwjuguo0');

  useEffect(() => {
    checkAuthStatus();
    
    // Handle callback from Kite redirect
    const urlParams = new URLSearchParams(window.location.search);
    const requestToken = urlParams.get('request_token');
    
    if (requestToken) {
      handleCallback(requestToken);
    }
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await axios.get('/api/kite/status');
      setIsAuthenticated(response.data.authenticated);
      
      if (onAuthChange) {
        onAuthChange(response.data.authenticated);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    }
  };

  const handleCallback = async (requestToken) => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.post('/api/kite/session', { requestToken });
      
      if (response.data.success) {
        setIsAuthenticated(true);
        if (onAuthChange) {
          onAuthChange(true);
        }
        
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
        alert('✓ Successfully authenticated with Kite!');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to authenticate');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      setError('');
      setLoading(true);
      
      // First set credentials
      await axios.post('/api/kite/credentials', {
        apiKey,
        apiSecret
      });
      
      // Get login URL
      const response = await axios.get('/api/kite/login-url', {
        params: { redirect_url: window.location.origin + window.location.pathname }
      });
      
      if (response.data.success) {
        // Redirect to Kite login
        window.location.href = response.data.loginUrl;
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to initiate login');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post('/api/kite/logout');
      setIsAuthenticated(false);
      if (onAuthChange) {
        onAuthChange(false);
      }
      alert('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="kite-login">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="kite-login authenticated">
        <div className="auth-card">
          <div className="auth-header">
            <span className="status-indicator connected"></span>
            <h3>Kite Connect - Active</h3>
          </div>
          
          <div className="token-info">
            <div className="info-row">
              <span className="label">API Key:</span>
              <span className="value">{apiKey}</span>
            </div>
            <div className="info-row">
              <span className="label">Status:</span>
              <span className="value success">✓ Authenticated</span>
            </div>
            <div className="info-row">
              <span className="label">Session:</span>
              <span className="value">Active (Valid for today)</span>
            </div>
          </div>

          <div className="button-group">
            <button onClick={checkAuthStatus} className="btn-refresh">
              Refresh Status
            </button>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
          
          <div className="help-text">
            <p>✓ You are authenticated with Kite Connect.</p>
            <p>You can now update strategy prices and fetch live market data.</p>
            <p>⚠️ Session expires daily - re-login tomorrow for fresh access.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kite-login">
      <div className="auth-card">
        <h3>Login to Kite Connect</h3>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="info-box">
          <p><strong>Your API Credentials:</strong></p>
          <ul>
            <li>✓ API Key: {apiKey}</li>
            <li>✓ API Secret: Configured</li>
          </ul>
        </div>

        <div className="info-message">
          <p>Click the button below to login with Zerodha.</p>
          <p>You will be redirected to Zerodha's login page for authentication.</p>
          <p><strong>Fresh login required every time</strong> - no old tokens used.</p>
        </div>

        <button 
          onClick={handleLogin}
          disabled={loading}
          className="btn-login"
        >
          {loading ? 'Redirecting...' : '🔐 Login to Kite Connect'}
        </button>
        
        <div className="help-text">
          <p><strong>How it works:</strong></p>
          <ol>
            <li>Click "Login to Kite Connect"</li>
            <li>You'll be redirected to Zerodha</li>
            <li>Login with your Zerodha credentials</li>
            <li>Authorize the app</li>
            <li>You'll be redirected back with fresh access token</li>
          </ol>
          <p>⚠️ Access tokens are valid for 24 hours only.</p>
        </div>
      </div>
    </div>
  );
};

export default KiteLogin;
