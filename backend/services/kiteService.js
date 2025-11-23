const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

class KiteService {
  constructor() {
    this.apiKey = process.env.KITE_API_KEY || 'psh8upjjdhvmfqan';
    this.apiSecret = process.env.KITE_API_SECRET || 'eew6bqyh6n6ud4nm81i4z6g4lwjuguo0';
    this.accessToken = null; // Always start with no token - require fresh login
    this.requestToken = null;
    this.baseUrl = 'https://api.kite.trade';
    
    console.log('✓ Kite Service initialized');
    console.log('✓ API Key:', this.apiKey);
    console.log('⚠ Access Token: Not loaded - Login required for fresh token');
  }

  // Generate login URL (no redirect needed - user will manually copy token)
  getLoginUrl() {
    if (!this.apiKey) {
      throw new Error('API Key not configured');
    }
    return `https://kite.zerodha.com/connect/login?api_key=${this.apiKey}`;
  }

  // Generate session using request token
  async generateSession(requestToken) {
    try {
      this.requestToken = requestToken;
      
      console.log('🔍 Debug - Generate Session:');
      console.log('  API Key:', this.apiKey);
      console.log('  API Key Length:', this.apiKey?.length);
      console.log('  API Secret:', this.apiSecret ? '***set***' : 'NOT SET');
      console.log('  Request Token:', requestToken);
      console.log('  Request Token Length:', requestToken?.length);
      
      // Generate checksum
      const checksum = crypto
        .createHash('sha256')
        .update(this.apiKey + requestToken + this.apiSecret)
        .digest('hex');

      console.log('  Checksum:', checksum);

      // Kite API expects form data, not JSON
      const formData = new URLSearchParams();
      formData.append('api_key', this.apiKey);
      formData.append('request_token', requestToken);
      formData.append('checksum', checksum);

      console.log('📤 Sending to Kite API:');
      console.log('  Endpoint:', `${this.baseUrl}/session/token`);
      console.log('  Form Data:', formData.toString());

      const response = await axios.post(`${this.baseUrl}/session/token`, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      console.log('✅ Kite API Response:', response.data);

      if (response.data && response.data.data) {
        this.accessToken = response.data.data.access_token;
        console.log('✅ Access Token Generated:', this.accessToken);
        return {
          success: true,
          accessToken: this.accessToken,
          data: response.data.data
        };
      }

      throw new Error('Failed to generate session');
    } catch (error) {
      console.error('❌ Kite session generation error:', error.response?.data || error.message);
      console.error('❌ Full error:', JSON.stringify(error.response?.data, null, 2));
      console.error('❌ Status code:', error.response?.status);
      throw new Error(error.response?.data?.message || 'Failed to authenticate with Kite');
    }
  }

  // Get quote for instruments
  async getQuote(instruments) {
    try {
      if (!this.accessToken) {
        throw new Error('Not authenticated. Please login first.');
      }

      const instrumentString = Array.isArray(instruments) ? instruments.join(',') : instruments;
      
      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: { i: instrumentString },
        headers: {
          'X-Kite-Version': '3',
          'Authorization': `token ${this.apiKey}:${this.accessToken}`
        }
      });

      return response.data.data;
    } catch (error) {
      console.error('Kite quote fetch error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to fetch quotes');
    }
  }

  // Get LTP (Last Traded Price) for instruments
  async getLTP(instruments) {
    try {
      if (!this.accessToken) {
        throw new Error('Not authenticated. Please login first.');
      }

      const instrumentString = Array.isArray(instruments) ? instruments.join(',') : instruments;
      
      const response = await axios.get(`${this.baseUrl}/quote/ltp`, {
        params: { i: instrumentString },
        headers: {
          'X-Kite-Version': '3',
          'Authorization': `token ${this.apiKey}:${this.accessToken}`
        }
      });

      return response.data.data;
    } catch (error) {
      console.error('Kite LTP fetch error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to fetch LTP');
    }
  }

  // Get historical data
  async getHistoricalData(instrument, from, to, interval = 'day') {
    try {
      if (!this.accessToken) {
        throw new Error('Not authenticated. Please login first.');
      }

      const response = await axios.get(
        `${this.baseUrl}/instruments/historical/${instrument}/${interval}`,
        {
          params: { from, to },
          headers: {
            'X-Kite-Version': '3',
            'Authorization': `token ${this.apiKey}:${this.accessToken}`
          }
        }
      );

      return response.data.data.candles;
    } catch (error) {
      console.error('Kite historical data error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to fetch historical data');
    }
  }

  // Get instruments list
  async getInstruments(exchange = null) {
    try {
      const url = exchange 
        ? `${this.baseUrl}/instruments/${exchange}`
        : `${this.baseUrl}/instruments`;

      const response = await axios.get(url, {
        headers: {
          'X-Kite-Version': '3',
          'Authorization': this.accessToken ? `token ${this.apiKey}:${this.accessToken}` : undefined
        }
      });

      return response.data;
    } catch (error) {
      console.error('Kite instruments fetch error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to fetch instruments');
    }
  }

  // Check if authenticated
  isAuthenticated() {
    return this.accessToken !== null;
  }

  // Get current access token
  getAccessToken() {
    return this.accessToken;
  }

  // Set access token (for session restoration)
  setAccessToken(token) {
    this.accessToken = token;
  }

  // Logout
  logout() {
    this.accessToken = null;
    this.requestToken = null;
  }
}

// Export singleton instance
module.exports = new KiteService();
