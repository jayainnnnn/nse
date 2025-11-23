const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');

// Get all trades
router.get('/', async (req, res) => {
  try {
    const strategyData = await dataService.readStrategyData();
    res.json(strategyData);
  } catch (error) {
    console.error('Error fetching trades:', error);
    res.status(500).json({ error: 'Failed to fetch trades' });
  }
});

// Toggle trade status (should_trade)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params;
    const strategyData = await dataService.readStrategyData();
    
    const tradeIndex = strategyData.findIndex(
      t => (t.id || t.trade_id) == id
    );
    
    if (tradeIndex === -1) {
      return res.status(404).json({ error: 'Trade not found' });
    }
    
    // Toggle should_trade value
    const currentValue = strategyData[tradeIndex].should_trade;
    strategyData[tradeIndex].should_trade = currentValue === 1 || currentValue === '1' || currentValue === true ? 0 : 1;
    
    await dataService.updateStrategyData(strategyData);
    
    res.json({ 
      success: true, 
      trade: strategyData[tradeIndex],
      message: `Trade ${strategyData[tradeIndex].should_trade ? 'enabled' : 'disabled'}`
    });
  } catch (error) {
    console.error('Error toggling trade:', error);
    res.status(500).json({ error: 'Failed to toggle trade status' });
  }
});

// Update trade
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const strategyData = await dataService.readStrategyData();
    
    const tradeIndex = strategyData.findIndex(
      t => (t.id || t.trade_id) == id
    );
    
    if (tradeIndex === -1) {
      return res.status(404).json({ error: 'Trade not found' });
    }
    
    strategyData[tradeIndex] = { ...strategyData[tradeIndex], ...updates };
    await dataService.updateStrategyData(strategyData);
    
    res.json({ success: true, trade: strategyData[tradeIndex] });
  } catch (error) {
    console.error('Error updating trade:', error);
    res.status(500).json({ error: 'Failed to update trade' });
  }
});

module.exports = router;
