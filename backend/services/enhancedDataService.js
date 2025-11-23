const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mlTrainingService = require('./mlTrainingService');

class EnhancedDataService {
  constructor() {
    this.dataDir = path.join(__dirname, '../../');
    this.dailyDataPath = path.join(this.dataDir, 'Daily_data.csv');
    this.strategyDataPath = path.join(this.dataDir, 'strategy_data.csv');
    this.tradeStartDate = new Date('2025-11-10');
  }

  // Parse option symbol from text
  // Example: "NIFTY25NOV22900PE" -> { underlying: "NIFTY", expiry: "25NOV", strike: 22900, type: "PE" }
  parseOptionSymbol(symbolText) {
    // Match pattern like: NIFTY25NOV22900PE or SBIN25NOV965CE
    const match = symbolText.match(/([A-Z]+)(\d{2}[A-Z]{3})(\d+)(CE|PE)/);
    
    if (match) {
      return {
        underlying: match[1],
        expiry: match[2],
        strike: parseInt(match[3]),
        optionType: match[4],
        fullSymbol: match[0]
      };
    }
    return null;
  }

  // Parse symbol combination into individual legs
  // Example: "Sell NIFTY25NOV22900PE & Buy 2x NIFTY25NOV22850PE"
  parseSymbolCombo(comboText) {
    const legs = [];
    
    // Split by & or comma
    const parts = comboText.split(/[&,]/);
    
    for (const part of parts) {
      const trimmed = part.trim();
      
      // Extract action (Buy/Sell), quantity, and symbol
      let action = 'BUY';
      let quantity = 1;
      
      if (trimmed.toLowerCase().startsWith('sell')) {
        action = 'SELL';
      } else if (trimmed.toLowerCase().startsWith('buy')) {
        action = 'BUY';
      }
      
      // Extract quantity (e.g., "2x" or "3x")
      const qtyMatch = trimmed.match(/(\d+)x/i);
      if (qtyMatch) {
        quantity = parseInt(qtyMatch[1]);
      }
      
      // Extract symbol
      const symbol = this.parseOptionSymbol(trimmed);
      
      if (symbol) {
        legs.push({
          action,
          quantity,
          symbol
        });
      }
    }
    
    return legs;
  }

  // Get price for a symbol on a specific date
  getPriceOnDate(dailyData, symbol, date) {
    // Format date as YYYY-MM-DD to match CSV format
    const dateStr = date.toISOString().split('T')[0];
    
    // Find matching row in daily data
    const match = dailyData.find(row => {
      return row.date === dateStr && 
             row.trading_symbol && 
             row.trading_symbol.includes(symbol.fullSymbol);
    });
    
    if (match) {
      return {
        close: parseFloat(match.ltp) || 0,
        open: parseFloat(match.ltp) || 0,
        high: parseFloat(match.ltp) || 0,
        low: parseFloat(match.ltp) || 0
      };
    }
    
    return null;
  }

  // Calculate P&L for a single leg
  calculateLegPnL(leg, entryPrice, currentPrice) {
    if (!entryPrice || !currentPrice) return 0;
    
    let pnl = 0;
    if (leg.action === 'SELL') {
      // For sold options: profit when price decreases
      pnl = (entryPrice - currentPrice) * leg.quantity;
    } else {
      // For bought options: profit when price increases
      pnl = (currentPrice - entryPrice) * leg.quantity;
    }
    
    // Convert to absolute value (assuming lot size)
    return pnl * 25; // Default lot size, can be customized per underlying
  }

  // Calculate daily P&L for date range
  async calculateDailyPnL(legs, dailyData, startDate, endDate) {
    const dailyPnL = [];
    const currentDate = new Date(startDate);
    
    // Get entry prices (prices on start date)
    const entryPrices = {};
    for (const leg of legs) {
      const price = this.getPriceOnDate(dailyData, leg.symbol, startDate);
      if (price) {
        entryPrices[leg.symbol.fullSymbol] = price.close;
      }
    }
    
    // Calculate P&L for each day
    while (currentDate <= endDate) {
      let dayPnL = 0;
      let hasAllPrices = true;
      
      for (const leg of legs) {
        const entryPrice = entryPrices[leg.symbol.fullSymbol];
        const currentPrice = this.getPriceOnDate(dailyData, leg.symbol, currentDate);
        
        if (entryPrice && currentPrice) {
          dayPnL += this.calculateLegPnL(leg, entryPrice, currentPrice.close);
        } else {
          hasAllPrices = false;
        }
      }
      
      if (hasAllPrices) {
        dailyPnL.push({
          date: new Date(currentDate),
          pnl: dayPnL
        });
      }
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dailyPnL;
  }

  // Main portfolio calculation
  async calculatePortfolio() {
    try {
      const [strategyData, dailyData] = await Promise.all([
        this.readStrategyData(),
        this.readDailyData()
      ]);

      if (!strategyData || strategyData.length === 0) {
        return {
          strategies: [],
          totalMargin: 0,
          totalReturn: 0,
          todayProfit: 0,
          totalPnL: 0,
          stats: { totalStrategies: 0 }
        };
      }

      // Find the latest date in daily data
      const latestDateStr = dailyData.reduce((latest, row) => {
        return row.date > latest ? row.date : latest;
      }, '2000-01-01');
      
      const today = new Date(latestDateStr);
      const startDate = this.tradeStartDate;
      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const strategies = [];
      let totalMargin = 0;
      let totalTodayProfit = 0;
      let totalPnL = 0;

      for (let i = 0; i < strategyData.length; i++) {
        const row = strategyData[i];
        
        const strategyName = row['Strategy Name'] || row.strategy_name || '';
        const symbolCombo = row['symbol_combo'] || '';
        const margin = parseFloat(row['margin']) || 0;
        const riskAdjReturn = parseFloat(row['risk_adj_return']) || 0;
        const term = row['Term'] || row['term'] || 's';

        // Parse legs from symbol combination
        const legs = this.parseSymbolCombo(symbolCombo);
        
        // Get entry and current prices for each leg
        const legsWithPrices = legs.map(leg => {
          const entryPrice = this.getPriceOnDate(dailyData, leg.symbol, startDate);
          const currentPrice = this.getPriceOnDate(dailyData, leg.symbol, today);
          
          let legPnL = 0;
          if (entryPrice && currentPrice) {
            legPnL = this.calculateLegPnL(leg, entryPrice.close, currentPrice.close);
          }
          
          return {
            action: leg.action,
            quantity: leg.quantity,
            symbol: leg.symbol.fullSymbol,
            underlying: leg.symbol.underlying,
            strike: leg.symbol.strike,
            optionType: leg.symbol.optionType,
            entryPrice: entryPrice ? entryPrice.close : null,
            currentPrice: currentPrice ? currentPrice.close : null,
            pnl: legPnL
          };
        });
        
        // Calculate daily P&L
        const dailyPnLData = await this.calculateDailyPnL(legs, dailyData, startDate, today);
        
        // Get today's P&L (last entry)
        const todayPnL = dailyPnLData.length > 0 ? dailyPnLData[dailyPnLData.length - 1].pnl : 0;
        
        // Get 30-day P&L history
        const last30Days = dailyPnLData.filter(d => d.date >= thirtyDaysAgo);
        
        // Calculate cumulative P&L
        const totalStrategyPnL = dailyPnLData.length > 0 
          ? dailyPnLData[dailyPnLData.length - 1].pnl 
          : 0;

        const strategy = {
          id: i + 1,
          strategyName,
          symbolCombo,
          margin,
          riskAdjReturn,
          returnPercentage: riskAdjReturn * 100,
          potentialReturn: margin * riskAdjReturn,
          term,
          termLabel: term === 's' ? 'Short' : term === 'm' ? 'Medium' : 'Long',
          legs: legsWithPrices,
          todayPnL,
          totalPnL: totalStrategyPnL,
          pnlPercentage: margin > 0 ? (totalStrategyPnL / margin) * 100 : 0,
          last30DaysPnL: last30Days,
          dailyPnL: dailyPnLData
        };

        strategies.push(strategy);
        totalMargin += margin;
        totalTodayProfit += todayPnL;
        totalPnL += totalStrategyPnL;
      }

      const avgReturn = strategies.length > 0
        ? strategies.reduce((sum, s) => sum + s.riskAdjReturn, 0) / strategies.length * 100
        : 0;

      // Auto-generate ML training data
      console.log('📊 Generating ML training data...');
      const mlResults = await mlTrainingService.processStrategiesForML(
        strategies, 
        startDate, 
        today
      );
      console.log(`✓ ML Data: ${mlResults.added} records, ${mlResults.reached10Percent} reached 10% threshold`);

      return {
        strategies,
        totalMargin,
        totalReturn: strategies.reduce((sum, s) => sum + s.potentialReturn, 0),
        todayProfit: totalTodayProfit,
        totalPnL,
        totalPnLPercentage: totalMargin > 0 ? (totalPnL / totalMargin) * 100 : 0,
        avgReturn,
        tradeStartDate: startDate.toISOString(),
        lastUpdated: today.toISOString(),
        activeStrategies: strategies.length,
        mlTrainingData: mlResults,
        stats: {
          totalStrategies: strategies.length,
          shortTerm: strategies.filter(s => s.term === 's').length,
          mediumTerm: strategies.filter(s => s.term === 'm').length,
          longTerm: strategies.filter(s => s.term === 'l').length,
          avgMargin: totalMargin / strategies.length,
          bestReturn: Math.max(...strategies.map(s => s.riskAdjReturn)),
          bestPnL: Math.max(...strategies.map(s => s.totalPnL)),
          worstPnL: Math.min(...strategies.map(s => s.totalPnL))
        }
      };
    } catch (error) {
      console.error('Error calculating portfolio:', error);
      throw error;
    }
  }

  // Helper methods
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
}

const dataService = new EnhancedDataService();
module.exports = dataService;
