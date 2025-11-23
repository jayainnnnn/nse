const express = require('express');
const router = express.Router();
const dataService = require('../services/enhancedDataService');

// Get portfolio overview with real P&L calculations
router.get('/', async (req, res) => {
  try {
    console.log('Calculating portfolio with enhanced P&L...');
    const portfolio = await dataService.calculatePortfolio();
    res.json(portfolio);
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio data', details: error.message });
  }
});

// Get portfolio statistics
router.get('/stats', async (req, res) => {
  try {
    const portfolio = await dataService.calculatePortfolio();
    res.json(portfolio.stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio stats' });
  }
});

module.exports = router;
