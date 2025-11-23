const express = require('express');
const router = express.Router();
const mlTrainingService = require('../services/mlTrainingService');

// Get ML training data summary
router.get('/summary', async (req, res) => {
  try {
    const summary = mlTrainingService.getTrainingDataSummary();
    res.json(summary);
  } catch (error) {
    console.error('Error fetching ML summary:', error);
    res.status(500).json({ error: 'Failed to fetch ML training data summary' });
  }
});

// Initialize/reset training data file
router.post('/initialize', async (req, res) => {
  try {
    mlTrainingService.initializeTrainingFile();
    const summary = mlTrainingService.getTrainingDataSummary();
    res.json({ 
      message: 'ML training data file initialized',
      summary 
    });
  } catch (error) {
    console.error('Error initializing ML data:', error);
    res.status(500).json({ error: 'Failed to initialize ML training data' });
  }
});

module.exports = router;
