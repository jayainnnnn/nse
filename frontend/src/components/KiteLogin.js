import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './KiteLogin.css';

const KiteLogin = ({ onAuthChange }) => {
  const [loginUrl, setLoginUrl] = useState('');
  const [requestToken, setRequestToken] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTokenInput, setShowTokenInput] = useState(false);

  useEffect(() => {
    checkAuthStatus();
    fetchLoginUrl();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/kite/status');
      const auth = response.data.authenticated;
      setIsAuthenticated(auth);
      if (onAuthChange) onAuthChange(auth);
    } catch (error) {
      console.error('Auth check failed:', error);
    }
  };

  const fetchLoginUrl = async () => {
    try {
      // Backend auto-loads credentials from .env
      const response = await axios.get('http://localhost:5000/api/kite/login-url');
      setLoginUrl(response.data.loginUrl);
    } catch (error) {
      setError('Failed to load login URL. Check if backend is running.');
    }
  };

  const handleOpenLogin = () => {
    if (loginUrl) {
      window.open(loginUrl, '_blank');
      setShowTokenInput(true);
    }
  };

  const handleSubmitToken = async (e) => {
    e.preventDefault();
    
    if (!requestToken.trim()) {
      setError('Please enter the request token');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.post('http://localhost:5000/api/kite/session', {
        requestToken: requestToken.trim()
      });
      
      if (response.data.success) {
        setIsAuthenticated(true);
        setShowTokenInput(false);
        setRequestToken('');
        if (onAuthChange) onAuthChange(true);
        alert('✅ Login successful! Token saved for this session.');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/api/kite/logout');
      setIsAuthenticated(false);
      setShowTokenInput(false);
      setRequestToken('');
      if (onAuthChange) onAuthChange(false);
      fetchLoginUrl(); // Refresh login URL for next login
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="kite-login-container">
        <div className="kite-login-card">
          <h2>🔐 Kite Connect - Active</h2>
          
          <div className="authenticated-section">
            <div className="success-message">
              ✅ Successfully authenticated! Token saved for this session.
            </div>
            
            <div className="session-info">
              <p><strong>Session Status:</strong> Active</p>
              <p><strong>Token Validity:</strong> 24 hours from login</p>
              <p>You can now fetch live prices and manage strategies.</p>
            </div>
            
            <button onClick={handleLogout} className="logout-button">
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kite-login-container">
      <div className="kite-login-card">
        <h2>🔐 Kite Connect Login</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        <div className="login-section">
          <div className="info-message">
            <p>📋 <strong>Simple Login Steps:</strong></p>
            <ol>
              <li>Click "Open Login Page" below</li>
              <li>Login with your Zerodha credentials</li>
              <li>After login, copy the <strong>request_token</strong> from the URL</li>
              <li>Paste the token below and click Login</li>
            </ol>
            <p className="note">💡 API credentials are loaded from backend automatically</p>
          </div>
          
          <div className="login-url-section">
            <button 
              onClick={handleOpenLogin}
              disabled={!loginUrl || loading}
              className="login-button"
            >
              🌐 Open Login Page
            </button>
          </div>
          
          {showTokenInput && (
            <form onSubmit={handleSubmitToken} className="token-form">
              <label>Request Token:</label>
              <input
                type="text"
                value={requestToken}
                onChange={(e) => setRequestToken(e.target.value)}
                placeholder="Paste request_token from URL here"
                className="token-input"
                disabled={loading}
              />
              <button 
                type="submit" 
                disabled={loading || !requestToken.trim()}
                className="submit-button"
              >
                {loading ? '⏳ Authenticating...' : '✅ Login'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default KiteLogin;
