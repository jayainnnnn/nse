const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const portfolioRoutes = require('./routes/portfolio');
const uploadRoutes = require('./routes/upload');
const tradeRoutes = require('./routes/trades');
const mlTrainingRoutes = require('./routes/mlTraining');
const kiteRoutes = require('./routes/kite');
const strategyRoutes = require('./routes/strategy');
const dataFetchRoutes = require('./routes/dataFetch');

const app = express();
const PORT = process.env.PORT || 5000;

// Global error handlers
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/trades', tradeRoutes);
app.use('/api/ml-training', mlTrainingRoutes);
app.use('/api/kite', kiteRoutes);
app.use('/api/strategy', strategyRoutes);
app.use('/api/data', dataFetchRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Trading Portfolio Backend is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Express error handler:', err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
