const express = require('express');
const router = express.Router();
const dataFetchService = require('../services/dataFetchService');

// Fetch NSE data for date range
router.post('/nse', async (req, res) => {
  try {
    const { startDate, endDate, symbols } = req.body;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const result = await dataFetchService.fetchNSEData(startDate, endDate, symbols);
    
    res.json(result);
  } catch (error) {
    console.error('Fetch NSE data error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Fetch NFO data for date range
router.post('/nfo', async (req, res) => {
  try {
    const { startDate, endDate, symbols } = req.body;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const result = await dataFetchService.fetchNFOData(startDate, endDate, symbols);
    
    res.json(result);
  } catch (error) {
    console.error('Fetch NFO data error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Fetch and merge complete data
router.post('/fetch-complete', async (req, res) => {
  try {
    const { startDate, endDate } = req.body;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const result = await dataFetchService.fetchCompleteData(startDate, endDate);
    
    res.json(result);
  } catch (error) {
    console.error('Fetch complete data error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get merged data
router.get('/merged', async (req, res) => {
  try {
    const data = await dataFetchService.getMergedData();
    
    res.json({ 
      success: true, 
      data 
    });
  } catch (error) {
    console.error('Get merged data error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get available data files
router.get('/files', async (req, res) => {
  try {
    const files = await dataFetchService.getAvailableDataFiles();
    
    res.json({ 
      success: true, 
      data: files 
    });
  } catch (error) {
    console.error('Get data files error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
