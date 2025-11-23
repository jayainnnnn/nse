# 🚀 Quick Start Guide

## Complete Trading Strategy Application Setup

### 📦 Step 1: Install Dependencies

Open PowerShell in the project root directory and run:

```powershell
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

cd ..
```

Or simply run the install script:
```bash
install.bat
```

### 🔧 Step 2: Configure Kite API

1. **Get Kite Connect API Credentials:**
   - Visit: https://kite.zerodha.com/connect/login
   - Create a new app
   - Set Redirect URL to: `http://localhost:3000/callback`
   - Copy your API Key and API Secret

2. **Create .env file in backend folder:**

```env
KITE_API_KEY=your_api_key_here
KITE_API_SECRET=your_api_secret_here
PORT=5000
NODE_ENV=development
```

### 🎬 Step 3: Start the Application

```bash
start.bat
```

This will:
- Start the backend server on http://localhost:5000
- Start the frontend on http://localhost:3000 (opens automatically)

### 🔐 Step 4: Login to Kite

1. Open http://localhost:3000
2. Navigate to **Kite Login** page
3. Enter your API Key and Secret
4. Click "Save Credentials"
5. Click "Login to Kite"
6. Authorize the app on Zerodha's page
7. You'll be redirected back - you're now authenticated!

### 📊 Step 5: Start Using

#### Fetch Market Data
1. Go to **Fetch Data** page
2. Select date range (e.g., Nov 1, 2025 to Nov 15, 2025)
3. Click "Fetch Data"
4. Wait for NSE/NFO data to download and merge

#### View Your Strategies
1. Go to **Strategies** page
2. See your existing trades from Nov 15, 2025
3. Click "Update Current Prices" to get live P&L

#### Add New Strategy
1. On Strategies page, click "Add Strategy"
2. Fill in:
   - Date: When you entered the trade
   - Strategy Name: e.g., "Bull Call Spread"
   - Symbol Combo: e.g., "Buy NIFTY25DEC24000CE & Sell NIFTY25DEC24200CE"
   - Entry Price: The price you paid
   - Margin: Required margin
3. Click "Add Strategy"

#### Track P&L
- The dashboard shows:
  - Total strategies
  - Open positions
  - Total P&L (Green = Profit, Red = Loss)
  - Win rate
- Filter by date to see specific day's trades
- Update prices to see current P&L

### 📁 Important Files

- `strategy_data.csv` - Your trading strategies database
- `backend/.env` - API credentials (keep secret!)
- `nse_historical_data.csv` - NSE market data
- `nfo_historical_data.csv` - NFO derivatives data

### 🔄 Workflow

```
1. Login to Kite → 
2. Fetch historical data for date range → 
3. Add your strategies with entry prices → 
4. Update current prices → 
5. View P&L and performance
```

### 🛠️ Troubleshooting

**Backend won't start:**
```bash
cd backend
npm install
npm start
```

**Frontend won't start:**
```bash
cd frontend
npm install
npm start
```

**Kite authentication fails:**
- Verify API Key and Secret are correct
- Check redirect URL is: `http://localhost:3000/callback`
- Ensure your Kite app is active

**Price update fails:**
- Make sure you're logged in to Kite
- Check if instruments in strategy_data.csv are valid
- Verify market is open (for live prices)

### 📞 Need Help?

1. Check `COMPLETE_APP_README.md` for detailed documentation
2. Review browser console for errors (F12)
3. Check backend terminal for server logs

### 🎯 What's Already Set Up

✅ Sample strategies from Nov 15, 2025  
✅ Backend API with all routes  
✅ Kite Connect integration  
✅ Strategy P&L calculation  
✅ Data fetching from NSE/NFO  
✅ Full frontend UI  

### 🚦 Next Steps

1. **Customize strategies** - Add your own trades
2. **Analyze performance** - Use the dashboard metrics
3. **Automate** - Schedule data fetching
4. **Expand** - Add more strategy types

---

**🎉 You're all set! Happy trading!**
