/**
 * Script to create a sample strategy_data.xlsx file for the Trading Portfolio Management System
 * Run this script to generate sample trading strategies based on your Daily_data.csv
 * 
 * Usage: node create_sample_strategy.js
 */

const fs = require('fs');
const csv = require('csv-parser');
const XLSX = require('xlsx');

async function readDailyData() {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream('Daily_data.csv')
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

async function createSampleStrategyData() {
  console.log('='.repeat(60));
  console.log('Creating Sample Strategy Data for Trading Portfolio System');
  console.log('='.repeat(60));
  console.log();

  try {
    // Read daily data
    console.log('Reading Daily_data.csv...');
    const dailyData = await readDailyData();
    console.log(`✓ Loaded ${dailyData.length} rows from Daily_data.csv`);

    // Get unique symbols (limit to first 20 for sample)
    const uniqueSymbols = [...new Set(dailyData.map(d => d.trading_symbol))].slice(0, 20);
    console.log(`✓ Found ${uniqueSymbols.length} unique symbols`);

    const strategies = [];
    const strategyNames = [
      'Bull Call Spread',
      'Bear Put Spread',
      'Iron Condor',
      'Straddle',
      'Strangle',
      'Covered Call',
      'Protective Put',
      'Butterfly Spread',
      'Calendar Spread',
      'Directional Trade'
    ];

    // Create strategies for each symbol
    uniqueSymbols.forEach((symbol, idx) => {
      const symbolData = dailyData.filter(d => d.trading_symbol === symbol);
      
      if (symbolData.length === 0) return;

      const firstRow = symbolData[0];
      const entryPrice = parseFloat(firstRow.ltp) || 0;
      const baseSymbol = firstRow.base_symbol || symbol.split('25')[0] || 'N/A';
      const optionType = firstRow.option_type || 'c';
      const strike = firstRow.strike || 0;
      const expiryDate = firstRow.expiry_date || '2025-11-27';
      const entryDate = firstRow.date || '2025-11-03';
      const lotSize = parseInt(firstRow.lot_size) || 1;

      // Calculate target and stop loss
      const targetPrice = entryPrice * randomBetween(1.3, 1.8); // 30-80% profit target
      const stopLoss = entryPrice * randomBetween(0.6, 0.85);   // 15-40% stop loss

      // Random quantity (in multiples of lot size)
      const quantity = lotSize * Math.floor(randomBetween(1, 5));

      // Randomly decide if trade should be active (75% active)
      const shouldTrade = Math.random() > 0.25 ? 1 : 0;

      const strategy = {
        id: idx + 1,
        trading_symbol: symbol,
        base_symbol: baseSymbol,
        entry_price: parseFloat(entryPrice.toFixed(2)),
        target_price: parseFloat(targetPrice.toFixed(2)),
        stop_loss: parseFloat(stopLoss.toFixed(2)),
        quantity: quantity,
        should_trade: shouldTrade,
        entry_date: entryDate,
        expiry_date: expiryDate,
        option_type: optionType,
        strike: strike,
        strategy_name: getRandomElement(strategyNames)
      };

      strategies.push(strategy);
    });

    // Create worksheet from strategies
    const worksheet = XLSX.utils.json_to_sheet(strategies);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Strategies');

    // Write to file
    XLSX.writeFile(workbook, 'strategy_data.xlsx');

    console.log();
    console.log(`✅ Successfully created strategy_data.xlsx with ${strategies.length} trades!`);
    console.log(`   - Active trades: ${strategies.filter(s => s.should_trade === 1).length}`);
    console.log(`   - Inactive trades: ${strategies.filter(s => s.should_trade === 0).length}`);
    console.log();
    console.log('First 5 trades:');
    console.table(strategies.slice(0, 5));
    console.log();
    console.log('You can now:');
    console.log('1. Start the backend: cd backend && npm install && npm start');
    console.log('2. Start the frontend: cd frontend && npm install && npm start');
    console.log('3. View your portfolio at http://localhost:3000');

  } catch (error) {
    console.error('❌ Error creating strategy data:', error.message);
    
    if (error.code === 'ENOENT') {
      console.log('\n⚠️  Daily_data.csv not found!');
      console.log('Please ensure Daily_data.csv exists in the same directory.');
    }
  }
}

// Check if required modules are available
try {
  require('xlsx');
  require('csv-parser');
} catch (error) {
  console.log('⚠️  Required packages not found. Installing...');
  console.log('Please run: npm install xlsx csv-parser');
  console.log('Then run this script again: node create_sample_strategy.js');
  process.exit(1);
}

// Run the script
createSampleStrategyData();
