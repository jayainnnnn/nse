const express = require('express');
const router = express.Router();
const strategyService = require('../services/strategyService');

// Get all strategies
router.get('/', async (req, res) => {
  try {
    const strategies = await strategyService.getAllStrategies();
    res.json({ 
      success: true, 
      data: strategies 
    });
  } catch (error) {
    console.error('Get strategies error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get strategies by date range
router.get('/date-range', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const strategies = await strategyService.getStrategiesByDateRange(startDate, endDate);
    
    res.json({ 
      success: true, 
      data: strategies 
    });
  } catch (error) {
    console.error('Get strategies by date range error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update current prices for all strategies
router.post('/update-prices', async (req, res) => {
  try {
    const strategies = await strategyService.updateCurrentPrices();
    
    res.json({ 
      success: true, 
      message: 'Prices updated successfully',
      data: strategies 
    });
  } catch (error) {
    console.error('Update prices error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get P&L summary
router.get('/pnl-summary', async (req, res) => {
  try {
    const summary = await strategyService.getPnLSummary();
    
    res.json({ 
      success: true, 
      data: summary 
    });
  } catch (error) {
    console.error('Get P&L summary error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add new strategy
router.post('/', async (req, res) => {
  try {
    const strategyData = req.body;
    
    if (!strategyData.strategyName || !strategyData.symbolCombo || !strategyData.entryPrice) {
      return res.status(400).json({ 
        error: 'Strategy name, symbol combo, and entry price are required' 
      });
    }

    const newStrategy = await strategyService.addStrategy(strategyData);
    
    res.json({ 
      success: true, 
      message: 'Strategy added successfully',
      data: newStrategy 
    });
  } catch (error) {
    console.error('Add strategy error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
