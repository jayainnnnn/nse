const express = require('express');
const router = express.Router();
const kiteService = require('../services/kiteService');

// Get login URL (credentials auto-loaded from .env)
router.get('/login-url', (req, res) => {
  try {
    // No redirect URL needed - user will manually copy request token
    const loginUrl = kiteService.getLoginUrl();
    
    res.json({ 
      success: true, 
      loginUrl 
    });
  } catch (error) {
    console.error('Login URL error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate session with request token (token saved for entire session)
router.post('/session', async (req, res) => {
  try {
    const { requestToken } = req.body;
    
    if (!requestToken) {
      return res.status(400).json({ error: 'Request token is required' });
    }

    const result = await kiteService.generateSession(requestToken);
    
    res.json({
      ...result,
      message: 'Login successful! Token saved for this session.'
    });
  } catch (error) {
    console.error('Session generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Check authentication status
router.get('/status', (req, res) => {
  res.json({ 
    authenticated: kiteService.isAuthenticated(),
    accessToken: kiteService.isAuthenticated() ? 'Valid' : null
  });
});

// Get quote for instruments
router.post('/quote', async (req, res) => {
  try {
    const { instruments } = req.body;
    
    if (!instruments) {
      return res.status(400).json({ error: 'Instruments are required' });
    }

    const quotes = await kiteService.getQuote(instruments);
    
    res.json({ 
      success: true, 
      data: quotes 
    });
  } catch (error) {
    console.error('Quote fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get LTP for instruments
router.post('/ltp', async (req, res) => {
  try {
    const { instruments } = req.body;
    
    if (!instruments) {
      return res.status(400).json({ error: 'Instruments are required' });
    }

    const ltp = await kiteService.getLTP(instruments);
    
    res.json({ 
      success: true, 
      data: ltp 
    });
  } catch (error) {
    console.error('LTP fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get historical data
router.post('/historical', async (req, res) => {
  try {
    const { instrument, from, to, interval } = req.body;
    
    if (!instrument || !from || !to) {
      return res.status(400).json({ error: 'Instrument, from, and to dates are required' });
    }

    const data = await kiteService.getHistoricalData(instrument, from, to, interval);
    
    res.json({ 
      success: true, 
      data 
    });
  } catch (error) {
    console.error('Historical data error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Logout
router.post('/logout', (req, res) => {
  kiteService.logout();
  res.json({ 
    success: true, 
    message: 'Logged out successfully' 
  });
});

module.exports = router;
