# 🎯 Trading Portfolio Management System - Complete

## ✅ What Has Been Created

### Project Structure
```
Backtesting/
├── backend/                      # Node.js + Express Backend
│   ├── routes/
│   │   ├── portfolio.js         # Portfolio API endpoints
│   │   ├── trades.js            # Trade management endpoints
│   │   └── upload.js            # File upload endpoints
│   ├── services/
│   │   └── dataService.js       # Business logic & calculations
│   ├── server.js                # Express server
│   ├── package.json
│   └── README.md
│
├── frontend/                    # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.js    # Portfolio overview
│   │   │   ├── Holdings.js     # Detailed holdings view
│   │   │   ├── Trades.js       # Trade management
│   │   │   └── Upload.js       # File upload interface
│   │   ├── services/
│   │   │   └── api.js          # API client
│   │   ├── App.js              # Main app with routing
│   │   └── App.css             # Styles
│   ├── package.json
│   └── README.md
│
├── Daily_data.csv              # Your existing price data
├── strategy_data.xlsx          # Trading strategies (generated)
├── create_sample_strategy.js   # Sample data generator
├── install.bat                 # One-click installation
├── start.bat                   # One-click start
├── README.md                   # Main documentation
└── QUICKSTART.md              # Quick start guide
```

## 🚀 Getting Started (3 Options)

### Option 1: Easiest - Use Batch Scripts (Windows)

1. **Install everything:**
   ```bash
   install.bat
   ```

2. **Start the application:**
   ```bash
   start.bat
   ```

3. **Open browser to:** http://localhost:3000

### Option 2: Manual Installation

1. **Generate sample data:**
   ```bash
   npm install xlsx csv-parser
   node create_sample_strategy.js
   ```

2. **Install backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   Backend runs on http://localhost:5000

3. **Install frontend (in new terminal):**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   Frontend opens at http://localhost:3000

### Option 3: Development Mode

Backend with auto-reload:
```bash
cd backend
npm install
npm run dev
```

Frontend (already has hot reload):
```bash
cd frontend
npm install
npm start
```

## 📊 Features Overview

### 1. Dashboard
**URL:** http://localhost:3000/

**Features:**
- Total invested amount display
- Current portfolio value
- Total P&L (profit/loss) with percentage
- Active strategies count
- Max profit/loss statistics
- Top 10 performing trades table

**What it shows:**
- Real-time portfolio performance
- Quick overview of your trading activity
- Best performing positions

### 2. Holdings
**URL:** http://localhost:3000/holdings

**Features:**
- Complete list of all positions
- Filter by active/inactive status
- Sort by P&L amount, P&L percentage, or symbol
- Shows for each holding:
  - Entry price and current price
  - Target price and stop loss
  - Quantity and invested value
  - Current value and P&L
  - Maximum potential profit and loss
  - Option details (type, strike, expiry)

**Use cases:**
- Analyze individual positions
- Find best/worst performers
- Review all trade parameters

### 3. Trades Management
**URL:** http://localhost:3000/trades

**Features:**
- View all trading strategies
- Enable/disable trades with one click
- Search by symbol or strategy name
- Filter by active/inactive status
- Shows trade statistics

**Key Feature: should_trade Toggle**
- Click "Enable" to include trade in portfolio (should_trade = 1)
- Click "Disable" to exclude trade from portfolio (should_trade = 0)
- Disabled trades are kept in database but not counted
- Perfect for testing different portfolio scenarios

### 4. Upload Data
**URL:** http://localhost:3000/upload

**Features:**
- Upload CSV files for daily price data
- Upload Excel files for strategy data
- Automatic duplicate prevention
- File format validation
- Instructions and examples included

**Supported formats:**
- Daily data: CSV with date, trading_symbol, ltp, etc.
- Strategy data: Excel with all trade parameters

## 🎮 How to Use

### Daily Workflow

1. **Morning Setup:**
   - Upload latest price data (Daily_data.csv)
   - Check Dashboard for overnight changes

2. **Trade Management:**
   - Go to Trades page
   - Enable trades you want to execute
   - Disable trades you want to skip

3. **Performance Monitoring:**
   - View Holdings for detailed analysis
   - Sort by P&L to find best/worst performers
   - Check max profit/loss potential

4. **Data Updates:**
   - Upload new strategies as you create them
   - Append new price data daily

### Testing Strategies

1. **Upload your strategies** via Upload page
2. **All trades start enabled** (should_trade = 1)
3. **Disable underperforming trades** on Trades page
4. **See updated portfolio** on Dashboard
5. **Compare scenarios** by enabling/disabling different combinations

## 🔧 Technical Details

### Backend API Endpoints

**Portfolio:**
- `GET /api/portfolio` - Complete portfolio with calculations
- `GET /api/portfolio/stats` - Statistics only

**Trades:**
- `GET /api/trades` - All trades from strategy_data.xlsx
- `PATCH /api/trades/:id/toggle` - Enable/disable trade
- `PUT /api/trades/:id` - Update trade details

**Upload:**
- `POST /api/upload/file` - Upload CSV/Excel files
  - Form data: `file` (the file), `fileType` ('daily_data' or 'strategy_data')

### Price Calculation Logic

1. System reads strategy_data.xlsx (your trades)
2. For each trade, finds current price from Daily_data.csv
3. Matches by `trading_symbol` and `entry_date`
4. If exact date not found, uses most recent price for that symbol
5. Calculates:
   - Current value = current_price × quantity
   - P&L = current_value - invested_value
   - P&L % = (P&L / invested_value) × 100
   - Max profit = (target_price - entry_price) × quantity
   - Max loss = (entry_price - stop_loss) × quantity

### Data File Formats

**Daily_data.csv** (already exists):
```csv
date,trading_symbol,ltp,volume,lot_size,base_symbol,strike,option_type,expiry_date,...
2025-11-03,ABB25NOV4400PE,4.0,375,125,ABB,4400.0,p,2025-11-27,...
```

**strategy_data.xlsx** (generated by script):
```
id | trading_symbol | base_symbol | entry_price | target_price | stop_loss | quantity | should_trade | entry_date | expiry_date | option_type | strike | strategy_name
1  | NIFTY25NOV24000CE | NIFTY | 100 | 150 | 80 | 50 | 1 | 2025-11-03 | 2025-11-27 | c | 24000 | Bull Call
```

## 🆘 Troubleshooting

### Backend won't start
- **Error:** Port 5000 in use
  - **Fix:** Stop other app using port 5000, or change port in backend/.env
- **Error:** Cannot find module
  - **Fix:** Run `npm install` in backend folder
- **Error:** Daily_data.csv not found
  - **Fix:** Ensure Daily_data.csv is in root folder (Backtesting/)

### Frontend shows no data
- **Check:** Is backend running? Should see "Server is running on port 5000"
- **Check:** Does strategy_data.xlsx exist? Run `node create_sample_strategy.js`
- **Check:** Browser console (F12) for errors

### Upload fails
- **CSV files:** Must have header row with column names
- **Excel files:** Must be .xlsx or .xls format
- **Columns:** Must match expected format (see QUICKSTART.md)

### Prices not updating
- **Check:** Daily_data.csv has data for your trading symbols
- **Check:** Dates in strategy_data match dates in Daily_data.csv
- **Note:** System uses most recent price if exact date not found

## 📝 File Requirements

### Required Files (Must Exist)
✅ Daily_data.csv - Your price data (already exists)
✅ strategy_data.xlsx - Your trades (create with script or upload)

### Optional Files
- backend/.env - Custom configuration
- frontend/.env - Custom API URL

## 🎨 Customization

### Add Your Own Trades

**Method 1: Upload via Web Interface**
1. Create Excel file with required columns
2. Go to http://localhost:3000/upload
3. Select "Strategy Data" and upload

**Method 2: Edit strategy_data.xlsx**
1. Open strategy_data.xlsx in Excel
2. Add new rows with your trades
3. Restart backend to see changes

**Method 3: Bulk Import**
1. Create CSV/Excel with many trades
2. Upload via Upload page
3. System appends to existing data

### Change Colors/Styling
Edit `frontend/src/App.css`:
- Change `--primary-color` for main theme
- Change `--success-color` for positive P&L
- Change `--danger-color` for negative P&L

### Add New Features
- Backend: Add routes in `backend/routes/`
- Frontend: Add pages in `frontend/src/pages/`
- API: Add functions in `frontend/src/services/api.js`

## 📊 Performance Tips

1. **Large Datasets:**
   - Filter inactive trades to reduce clutter
   - Use search to find specific symbols
   - Sort by P&L to focus on important trades

2. **Daily Updates:**
   - Upload new price data every morning
   - Review and enable/disable trades as needed
   - Check Dashboard for quick overview

3. **Strategy Testing:**
   - Keep all strategies in Excel
   - Enable only those you want to execute
   - Compare performance by toggling different sets

## 🔐 Data Safety

- All data stored locally in CSV/Excel files
- No external database required
- No cloud sync - your data stays on your computer
- Backup Daily_data.csv and strategy_data.xlsx regularly

## 📚 Next Steps

1. ✅ **Install:** Run `install.bat` or follow manual steps
2. ✅ **Start:** Run `start.bat` or start manually
3. ✅ **Explore:** Visit http://localhost:3000
4. ✅ **Customize:** Add your real trading strategies
5. ✅ **Monitor:** Check daily for performance updates

## 🌟 Key Advantages

✅ **Zerodha-like Interface** - Professional, clean design
✅ **Real-time Calculations** - P&L updates automatically
✅ **Easy Trade Management** - Enable/disable with one click
✅ **Flexible Data Upload** - Add data anytime via web interface
✅ **No External Dependencies** - All data stored locally
✅ **Scenario Testing** - Test different portfolio combinations
✅ **Complete History** - Never lose trade data

---

**Enjoy your Trading Portfolio Management System!** 🚀📈
