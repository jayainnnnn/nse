# Complete Trading Strategy Backtesting & Live Trading Application

## 🎯 Overview

This is a comprehensive full-stack application for trading strategy management, backtesting, and live trading with Kite Connect integration. The app allows you to:

- **Fetch NSE/NFO historical data** for any date range
- **Login with Kite API** to get live market prices
- **Add and manage trading strategies** with entry prices and positions
- **Track P&L** by comparing entry prices with current market prices
- **View performance metrics** and strategy analytics
- **Backtest strategies** using historical data

## 🏗️ Architecture

### Backend (Node.js/Express)
- **Server**: Express.js REST API
- **Services**:
  - `kiteService.js` - Kite Connect API integration
  - `strategyService.js` - Strategy management and P&L calculation
  - `dataFetchService.js` - NSE/NFO data fetching
- **Routes**:
  - `/api/kite` - Authentication and live price fetching
  - `/api/strategy` - Strategy CRUD and price updates
  - `/api/data` - Historical data fetching

### Frontend (React)
- **Pages**: Dashboard, Strategies, Holdings, Trades, Data Fetch
- **Components**:
  - `KiteLogin` - Kite Connect authentication
  - `StrategyDashboard` - Strategy management and P&L tracking
  - `DataFetch` - Historical data retrieval

### Data Files
- `strategy_data.csv` - Your trading strategies with dates, entry prices, and P&L
- `nse_historical_data.csv` - NSE market data
- `nfo_historical_data.csv` - NFO derivatives data
- `nse_nfo_mapping.csv` - Merged dataset

## 📋 Prerequisites

- Node.js (v14 or higher)
- Python 3.7+ (for data fetching scripts)
- Kite Connect API credentials ([Get them here](https://kite.zerodha.com/connect/login))

## 🚀 Installation

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Configure Environment

Create a `.env` file in the `backend` directory:

```env
KITE_API_KEY=your_api_key_here
KITE_API_SECRET=your_api_secret_here
PORT=5000
```

## 🎮 Usage

### Start the Application

#### Option 1: Using the start script (Windows)
```bash
# From the root directory
start.bat
```

#### Option 2: Manual start

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

The application will open at `http://localhost:3000`

## 🔑 Getting Started with Kite Connect

### Step 1: Get API Credentials
1. Visit [Kite Connect](https://kite.zerodha.com/connect/login)
2. Create an app to get your API Key and Secret
3. Set redirect URL to: `http://localhost:3000/callback`

### Step 2: Login to Kite
1. Navigate to **Kite Login** page in the app
2. Enter your API Key and Secret
3. Click "Save Credentials"
4. Click "Login to Kite"
5. You'll be redirected to Zerodha for authentication
6. After successful login, you'll be redirected back to the app

## 📊 Features

### 1. Fetch Historical Data
- Go to **Fetch Data** page
- Select start and end dates
- Click "Fetch Data" to download NSE/NFO data
- View available data files

### 2. Add Trading Strategies
- Go to **Strategies** page
- Click "Add Strategy"
- Fill in:
  - Date (when you entered the trade)
  - Strategy name (e.g., "Bull Call Spread")
  - Symbol combo (e.g., "Buy NIFTY25DEC24000CE & Sell NIFTY25DEC24200CE")
  - Entry price
  - Margin required
  - Term (Short/Medium/Long)

### 3. Track P&L
- Your strategies with entry prices from Nov 15, 2025 are already loaded
- Click "Update Current Prices" to fetch live prices from Kite
- The dashboard automatically calculates P&L:
  - **P&L = (Entry Price - Current Price) × Lot Size**
  - Green = Profit, Red = Loss

### 4. View Performance
- Total strategies count
- Open positions
- Total P&L across all strategies
- Win rate percentage
- Filter strategies by date

## 📁 Project Structure

```
Backtesting/
├── backend/
│   ├── server.js                 # Main server
│   ├── package.json
│   ├── services/
│   │   ├── kiteService.js        # Kite API integration
│   │   ├── strategyService.js    # Strategy management
│   │   └── dataFetchService.js   # Data fetching
│   └── routes/
│       ├── kite.js               # Kite API endpoints
│       ├── strategy.js           # Strategy endpoints
│       └── dataFetch.js          # Data fetching endpoints
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── components/
│   │   │   ├── KiteLogin.js      # Authentication UI
│   │   │   ├── StrategyDashboard.js  # Strategy P&L dashboard
│   │   │   └── DataFetch.js      # Data fetching UI
│   │   └── pages/
│   └── package.json
├── strategy_data.csv             # Your trading strategies
├── nse_hist.py                   # NSE data fetcher
├── nfo_hist.py                   # NFO data fetcher
├── merge_nse_nfo.py              # Data merger
└── start.bat                     # Windows startup script
```

## 🔌 API Endpoints

### Kite Authentication
- `POST /api/kite/credentials` - Store API credentials
- `GET /api/kite/login-url` - Get Kite login URL
- `POST /api/kite/session` - Generate session with request token
- `GET /api/kite/status` - Check authentication status
- `POST /api/kite/quote` - Get live quotes
- `POST /api/kite/ltp` - Get last traded price

### Strategy Management
- `GET /api/strategy` - Get all strategies
- `GET /api/strategy/date-range?startDate=&endDate=` - Filter by date
- `POST /api/strategy` - Add new strategy
- `POST /api/strategy/update-prices` - Update current prices from Kite
- `GET /api/strategy/pnl-summary` - Get P&L summary

### Data Fetching
- `POST /api/data/nse` - Fetch NSE data
- `POST /api/data/nfo` - Fetch NFO data
- `POST /api/data/fetch-complete` - Fetch and merge all data
- `GET /api/data/files` - List available data files

## 📈 Strategy Data Format

The `strategy_data.csv` file contains your trading strategies:

```csv
Date,Strategy Name,symbol_combo,entry_price,margin,risk_adj_return,Term,current_price,pnl,status
2025-11-15,Ratio Put Spread,Sell NIFTY25NOV22900PE & Buy 2x NIFTY25NOV22850PE,125.50,315.12,1.364256224,s,118.25,2283.60,open
```

**Fields:**
- `Date` - Trade entry date
- `Strategy Name` - Strategy type
- `symbol_combo` - Options positions
- `entry_price` - Your entry price
- `margin` - Margin required
- `current_price` - Latest market price (auto-updated)
- `pnl` - Profit/Loss (auto-calculated)
- `status` - open/closed

## 🎨 Screenshots

### Strategy Dashboard
View all your strategies with real-time P&L updates

### Kite Login
Secure authentication with Zerodha Kite

### Data Fetch
Download historical market data for any date range

## 🛠️ Troubleshooting

### "Not authenticated. Please login first"
- Make sure you've logged in to Kite
- Check if your API credentials are correct
- Try logging out and logging in again

### "Failed to fetch data"
- Ensure Python scripts are working
- Check if you have internet connection
- Verify date range is valid

### "Failed to update prices"
- Login to Kite first
- Ensure instruments are valid
- Check if market is open (for live prices)

## 🔐 Security Notes

- Never commit `.env` file to version control
- Keep your API Secret secure
- Access tokens expire daily - re-login when needed
- Use the app only on secure networks

## 📝 Development

### Add New Features

**Backend:**
1. Create service in `backend/services/`
2. Create route in `backend/routes/`
3. Register route in `server.js`

**Frontend:**
1. Create component in `frontend/src/components/`
2. Add route in `App.js`
3. Update navigation

## 🤝 Contributing

This is a personal project, but suggestions are welcome!

## 📄 License

MIT License - Feel free to use and modify

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review Kite Connect documentation
3. Check browser console for errors

## 🎯 Roadmap

- [ ] Add strategy templates
- [ ] Implement position sizing calculator
- [ ] Add risk management features
- [ ] Create advanced analytics dashboard
- [ ] Add multi-timeframe analysis
- [ ] Implement automated trading signals
- [ ] Add mobile app support

---

**Happy Trading! 📈💰**
