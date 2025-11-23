const fs = require('fs');
const path = require('path');
const { format } = require('fast-csv');

class MLTrainingService {
  constructor() {
    this.dataDir = path.join(__dirname, '../../');
    this.trainingDataPath = path.join(this.dataDir, 'ml_training_data.csv');
    this.threshold = 0.10; // 10% of max expected return
  }

  // Initialize training data CSV with headers if it doesn't exist
  initializeTrainingFile() {
    if (!fs.existsSync(this.trainingDataPath)) {
      const headers = [
        'timestamp',
        'strategy_name',
        'symbol_combo',
        'margin',
        'risk_adj_return',
        'expected_return',
        'actual_pnl',
        'pnl_percentage',
        'days_held',
        'term',
        'reached_10_percent',
        'trade_successful'
      ].join(',') + '\n';
      
      fs.writeFileSync(this.trainingDataPath, headers);
      console.log('✓ ML training data file initialized');
    }
  }

  // Check if strategy reached 10% of expected return
  checkTradeThreshold(strategy) {
    const expectedReturn = strategy.margin * strategy.riskAdjReturn;
    const threshold10Percent = expectedReturn * this.threshold;
    const actualPnL = strategy.totalPnL || 0;
    
    // Check if actual P&L reached 10% of expected return
    const reached10Percent = actualPnL >= threshold10Percent ? 1 : 0;
    
    // Consider trade successful if P&L is positive and above 10% threshold
    const tradeSuccessful = actualPnL > 0 && reached10Percent === 1 ? 1 : 0;
    
    return {
      reached10Percent,
      tradeSuccessful,
      threshold: threshold10Percent,
      actualPnL
    };
  }

  // Calculate days held
  calculateDaysHeld(tradeStartDate, currentDate) {
    const start = new Date(tradeStartDate);
    const current = new Date(currentDate);
    const diffTime = Math.abs(current - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  // Add strategy to ML training data
  async addTrainingRecord(strategy, tradeStartDate, currentDate) {
    try {
      this.initializeTrainingFile();
      
      const thresholdCheck = this.checkTradeThreshold(strategy);
      const daysHeld = this.calculateDaysHeld(tradeStartDate, currentDate);
      
      const record = {
        timestamp: new Date().toISOString(),
        strategy_name: strategy.strategyName,
        symbol_combo: strategy.symbolCombo,
        margin: strategy.margin,
        risk_adj_return: strategy.riskAdjReturn,
        expected_return: strategy.margin * strategy.riskAdjReturn,
        actual_pnl: strategy.totalPnL || 0,
        pnl_percentage: strategy.pnlPercentage || 0,
        days_held: daysHeld,
        term: strategy.term,
        reached_10_percent: thresholdCheck.reached10Percent,
        trade_successful: thresholdCheck.tradeSuccessful
      };
      
      // Append to CSV
      const csvLine = [
        record.timestamp,
        `"${record.strategy_name}"`,
        `"${record.symbol_combo}"`,
        record.margin,
        record.risk_adj_return,
        record.expected_return,
        record.actual_pnl,
        record.pnl_percentage,
        record.days_held,
        record.term,
        record.reached_10_percent,
        record.trade_successful
      ].join(',') + '\n';
      
      fs.appendFileSync(this.trainingDataPath, csvLine);
      
      return {
        added: true,
        record,
        threshold: thresholdCheck.threshold,
        reached: thresholdCheck.reached10Percent === 1
      };
      
    } catch (error) {
      console.error('Error adding training record:', error);
      return { added: false, error: error.message };
    }
  }

  // Process all strategies and add to training data
  async processStrategiesForML(strategies, tradeStartDate, currentDate) {
    this.initializeTrainingFile();
    
    const results = {
      total: strategies.length,
      added: 0,
      reached10Percent: 0,
      successful: 0,
      records: []
    };
    
    for (const strategy of strategies) {
      const result = await this.addTrainingRecord(strategy, tradeStartDate, currentDate);
      
      if (result.added) {
        results.added++;
        if (result.reached) {
          results.reached10Percent++;
        }
        if (result.record.trade_successful === 1) {
          results.successful++;
        }
        results.records.push({
          strategyName: strategy.strategyName,
          reached10Percent: result.record.reached_10_percent,
          actualPnL: result.record.actual_pnl,
          threshold: result.threshold
        });
      }
    }
    
    return results;
  }

  // Get training data summary
  getTrainingDataSummary() {
    try {
      if (!fs.existsSync(this.trainingDataPath)) {
        return {
          exists: false,
          totalRecords: 0
        };
      }
      
      const content = fs.readFileSync(this.trainingDataPath, 'utf-8');
      const lines = content.split('\n').filter(line => line.trim());
      const totalRecords = lines.length - 1; // Exclude header
      
      // Parse records to get statistics
      const records = lines.slice(1).map(line => {
        const parts = line.split(',');
        return {
          reached10Percent: parseInt(parts[10]) || 0,
          tradeSuccessful: parseInt(parts[11]) || 0
        };
      });
      
      const reached10Count = records.filter(r => r.reached10Percent === 1).length;
      const successfulCount = records.filter(r => r.tradeSuccessful === 1).length;
      
      return {
        exists: true,
        totalRecords,
        reached10Percent: reached10Count,
        successful: successfulCount,
        filePath: this.trainingDataPath
      };
      
    } catch (error) {
      console.error('Error reading training data:', error);
      return {
        exists: false,
        error: error.message
      };
    }
  }
}

const mlTrainingService = new MLTrainingService();
module.exports = mlTrainingService;
