const fs = require('fs').promises;
const path = require('path');
const csvParser = require('csv-parser');
const { createReadStream } = require('fs');
const { createWriteStream } = require('fs');
const { parse } = require('fast-csv');
const { format } = require('fast-csv');
const kiteService = require('./kiteService');

class StrategyService {
  constructor() {
    this.strategyDataPath = path.join(__dirname, '../../strategy_data.csv');
  }

  // Read all strategies
  async getAllStrategies() {
    return new Promise((resolve, reject) => {
      const strategies = [];
      
      createReadStream(this.strategyDataPath)
        .pipe(csvParser())
        .on('data', (row) => {
          strategies.push({
            date: row.Date,
            strategyName: row['Strategy Name'],
            symbolCombo: row.symbol_combo,
            entryPrice: parseFloat(row.entry_price) || 0,
            margin: parseFloat(row.margin) || 0,
            riskAdjReturn: parseFloat(row.risk_adj_return) || 0,
            term: row.Term,
            currentPrice: parseFloat(row.current_price) || 0,
            pnl: parseFloat(row.pnl) || 0,
            status: row.status
          });
        })
        .on('end', () => {
          resolve(strategies);
        })
        .on('error', (error) => {
          reject(error);
        });
    });
  }

  // Get strategies by date range
  async getStrategiesByDateRange(startDate, endDate) {
    const allStrategies = await this.getAllStrategies();
    
    return allStrategies.filter(strategy => {
      if (!strategy.date) return false;
      const strategyDate = new Date(strategy.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return strategyDate >= start && strategyDate <= end;
    });
  }

  // Update current prices for all strategies using Kite API
  async updateCurrentPrices() {
    try {
      if (!kiteService.isAuthenticated()) {
        throw new Error('Kite API not authenticated');
      }

      const strategies = await this.getAllStrategies();
      const updatedStrategies = [];

      for (const strategy of strategies) {
        if (strategy.status === 'open') {
          try {
            // Parse symbol combo to extract instruments
            const instruments = this.extractInstruments(strategy.symbolCombo);
            
            // Get current prices from Kite
            const quotes = await kiteService.getQuote(instruments);
            
            // Calculate current strategy price based on the combo
            const currentPrice = this.calculateStrategyPrice(strategy, quotes);
            
            // Calculate P&L
            const pnl = this.calculatePnL(
              strategy.entryPrice,
              currentPrice,
              strategy.margin
            );

            updatedStrategies.push({
              ...strategy,
              currentPrice: currentPrice.toFixed(2),
              pnl: pnl.toFixed(2)
            });
          } catch (error) {
            console.error(`Error updating strategy: ${strategy.strategyName}`, error.message);
            updatedStrategies.push(strategy);
          }
        } else {
          updatedStrategies.push(strategy);
        }
      }

      // Write updated strategies back to CSV
      await this.writeStrategiesToCSV(updatedStrategies);

      return updatedStrategies;
    } catch (error) {
      console.error('Error updating current prices:', error);
      throw error;
    }
  }

  // Extract instrument tokens from symbol combo
  extractInstruments(symbolCombo) {
    // This is a simplified version - you'll need to map symbols to Kite instrument tokens
    // For now, returning the raw symbols
    const instruments = [];
    const parts = symbolCombo.split('&');
    
    parts.forEach(part => {
      const match = part.match(/([A-Z0-9]+\d{2}[A-Z]{3}\d+(?:CE|PE))/);
      if (match) {
        instruments.push(`NFO:${match[1]}`);
      }
    });
    
    return instruments;
  }

  // Calculate strategy price based on quotes
  calculateStrategyPrice(strategy, quotes) {
    // This is a simplified calculation
    // You'll need to implement proper logic based on strategy type
    let totalPrice = 0;
    const instruments = Object.keys(quotes);
    
    instruments.forEach(instrument => {
      const quote = quotes[instrument];
      const ltp = quote.last_price || 0;
      
      // Determine if it's a buy or sell based on strategy combo
      if (strategy.symbolCombo.includes('Sell') && strategy.symbolCombo.includes(instrument)) {
        totalPrice -= ltp;
      } else if (strategy.symbolCombo.includes('Buy') && strategy.symbolCombo.includes(instrument)) {
        totalPrice += ltp;
      }
    });
    
    return Math.abs(totalPrice);
  }

  // Calculate P&L
  calculatePnL(entryPrice, currentPrice, margin) {
    const priceDiff = entryPrice - currentPrice;
    const lotSize = 25; // Default NIFTY lot size, should be dynamic
    return priceDiff * lotSize;
  }

  // Write strategies to CSV
  async writeStrategiesToCSV(strategies) {
    return new Promise((resolve, reject) => {
      const ws = createWriteStream(this.strategyDataPath);
      const csvStream = format({ headers: true });

      csvStream.pipe(ws);

      strategies.forEach(strategy => {
        csvStream.write({
          Date: strategy.date,
          'Strategy Name': strategy.strategyName,
          symbol_combo: strategy.symbolCombo,
          entry_price: strategy.entryPrice,
          margin: strategy.margin,
          risk_adj_return: strategy.riskAdjReturn,
          Term: strategy.term,
          current_price: strategy.currentPrice,
          pnl: strategy.pnl,
          status: strategy.status
        });
      });

      csvStream.end();

      ws.on('finish', () => resolve());
      ws.on('error', (error) => reject(error));
    });
  }

  // Add new strategy
  async addStrategy(strategyData) {
    const strategies = await this.getAllStrategies();
    strategies.push({
      date: strategyData.date || new Date().toISOString().split('T')[0],
      strategyName: strategyData.strategyName,
      symbolCombo: strategyData.symbolCombo,
      entryPrice: parseFloat(strategyData.entryPrice),
      margin: parseFloat(strategyData.margin),
      riskAdjReturn: parseFloat(strategyData.riskAdjReturn || 0),
      term: strategyData.term || 's',
      currentPrice: parseFloat(strategyData.entryPrice),
      pnl: 0,
      status: 'open'
    });

    await this.writeStrategiesToCSV(strategies);
    return strategies[strategies.length - 1];
  }

  // Get P&L summary
  async getPnLSummary() {
    const strategies = await this.getAllStrategies();
    
    const summary = {
      totalStrategies: strategies.length,
      openStrategies: strategies.filter(s => s.status === 'open').length,
      closedStrategies: strategies.filter(s => s.status === 'closed').length,
      totalPnL: strategies.reduce((sum, s) => sum + (s.pnl || 0), 0),
      profitableStrategies: strategies.filter(s => s.pnl > 0).length,
      losingStrategies: strategies.filter(s => s.pnl < 0).length,
      byDate: {}
    };

    // Group by date
    strategies.forEach(strategy => {
      if (strategy.date) {
        if (!summary.byDate[strategy.date]) {
          summary.byDate[strategy.date] = {
            count: 0,
            pnl: 0
          };
        }
        summary.byDate[strategy.date].count++;
        summary.byDate[strategy.date].pnl += strategy.pnl || 0;
      }
    });

    return summary;
  }
}

module.exports = new StrategyService();
