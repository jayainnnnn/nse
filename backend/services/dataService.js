const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const XLSX = require('xlsx');

class DataService {
  constructor() {
    this.dataDir = path.join(__dirname, '../../');
    this.dailyDataPath = path.join(this.dataDir, 'Daily_data.csv');
    this.strategyDataPath = path.join(this.dataDir, 'strategy_data.csv');
  }

  // Read Daily Data CSV
  async readDailyData() {
    return new Promise((resolve, reject) => {
      const results = [];
      if (!fs.existsSync(this.dailyDataPath)) {
        return resolve([]);
      }
      
      fs.createReadStream(this.dailyDataPath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', (error) => reject(error));
    });
  }

  // Read Strategy Data CSV
  async readStrategyData() {
    return new Promise((resolve, reject) => {
      const results = [];
      if (!fs.existsSync(this.strategyDataPath)) {
        return resolve([]);
      }
      
      fs.createReadStream(this.strategyDataPath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', (error) => reject(error));
    });
  }

  // Update strategy data CSV
  async updateStrategyData(strategies) {
    try {
      const { format } = require('fast-csv');
      const writeStream = fs.createWriteStream(this.strategyDataPath);
      const csvStream = format({ headers: true });
      
      csvStream.pipe(writeStream);
      strategies.forEach(row => csvStream.write(row));
      csvStream.end();
      
      return new Promise((resolve, reject) => {
        writeStream.on('finish', () => resolve({ success: true }));
        writeStream.on('error', (error) => reject(error));
      });
    } catch (error) {
      console.error('Error updating strategy data:', error);
      return { success: false, error: error.message };
    }
  }

  // Get current price for a symbol on a specific date
  getCurrentPrice(dailyData, symbol, date) {
    const symbolData = dailyData.filter(d => 
      d.trading_symbol === symbol && d.date === date
    );
    
    if (symbolData.length > 0) {
      return parseFloat(symbolData[0].ltp) || 0;
    }
    return null;
  }

  // Calculate strategy-level portfolio metrics
  async calculatePortfolio() {
    try {
      const [dailyData, strategyData] = await Promise.all([
        this.readDailyData(),
        this.readStrategyData()
      ]);

      if (!strategyData || strategyData.length === 0) {
        return {
          strategies: [],
          totalMargin: 0,
          totalReturn: 0,
          avgReturn: 0,
          activeStrategies: 0,
          stats: {
            totalStrategies: 0,
            shortTerm: 0,
            mediumTerm: 0,
            longTerm: 0,
            avgMargin: 0,
            bestReturn: 0
          }
        };
      }

      // Parse strategy data from CSV
      const strategies = strategyData.map((row, idx) => {
        const strategyName = row['Strategy Name'] || row.strategy_name || 'Unknown';
        const symbolCombo = row.symbol_combo || row.symbols || 'N/A';
        const margin = parseFloat(row.margin) || 0;
        const riskAdjReturn = parseFloat(row.risk_adj_return) || 0;
        const term = (row.Term || row.term || 's').toLowerCase();
        
        // Calculate potential return based on margin and risk-adjusted return
        const potentialReturn = margin * riskAdjReturn;
        const returnPercentage = riskAdjReturn * 100;

        return {
          id: idx + 1,
          strategyName,
          symbolCombo,
          margin,
          riskAdjReturn,
          returnPercentage,
          potentialReturn,
          term,
          termLabel: term === 's' ? 'Short' : term === 'm' ? 'Medium' : term === 'l' ? 'Long' : 'Unknown'
        };
      });

      // Sort by risk-adjusted return
      strategies.sort((a, b) => b.riskAdjReturn - a.riskAdjReturn);

      // Calculate overall metrics
      const totalMargin = strategies.reduce((sum, s) => sum + s.margin, 0);
      const totalReturn = strategies.reduce((sum, s) => sum + s.potentialReturn, 0);
      const avgReturn = strategies.length > 0 ? totalReturn / strategies.length : 0;
      const avgMargin = strategies.length > 0 ? totalMargin / strategies.length : 0;

      const shortTerm = strategies.filter(s => s.term === 's').length;
      const mediumTerm = strategies.filter(s => s.term === 'm').length;
      const longTerm = strategies.filter(s => s.term === 'l').length;

      const bestReturn = strategies.length > 0 ? Math.max(...strategies.map(s => s.riskAdjReturn)) : 0;

      return {
        strategies,
        totalMargin,
        totalReturn,
        avgReturn,
        activeStrategies: strategies.length,
        stats: {
          totalStrategies: strategies.length,
          shortTerm,
          mediumTerm,
          longTerm,
          avgMargin,
          bestReturn
        }
      };
    } catch (error) {
      console.error('Error calculating portfolio:', error);
      throw error;
    }
  }
}

module.exports = new DataService();
