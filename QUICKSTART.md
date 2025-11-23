# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Create Sample Strategy Data

First, generate a sample `strategy_data.xlsx` file from your existing `Daily_data.csv`:

```bash
npm install xlsx csv-parser
node create_sample_strategy.js
```

This will create a `strategy_data.xlsx` file with 20 sample trades based on your actual price data.

### Step 2: Start the Backend Server

Open a terminal and run:

```bash
cd backend
npm install
npm start
```

The backend server will start on `http://localhost:5000`

### Step 3: Start the Frontend Application

Open another terminal and run:

```bash
cd frontend
npm install
npm start
```

The frontend will open automatically at `http://localhost:3000`

---

## 📊 What You'll See

### Dashboard (Home)
- Total invested amount
- Current portfolio value
- Total P&L with percentage
- Number of active strategies
- Top performing trades table
- Max profit/loss statistics

### Holdings
- Complete list of all positions
- Filter by active/inactive status
- Sort by P&L, percentage, or symbol
- Shows entry price, current price, target, stop loss
- Max profit and max loss potential for each trade

### Trades
- All trading strategies in one place
- Enable/disable trades with one click (should_trade column)
- Search by symbol or strategy name
- View trade details including entry date, expiry, quantities

### Upload Data
- Upload new CSV files to append to Daily_data.csv
- Upload new Excel files to add more strategies
- Automatic duplicate prevention
- Instructions and file format examples

---

## 🔧 Customization

### Adding Your Own Strategies

1. **Manual Creation**: Create an Excel file with these columns:
   - id, trading_symbol, base_symbol, entry_price, target_price
   - stop_loss, quantity, should_trade, entry_date, expiry_date
   - option_type, strike, strategy_name

2. **Through Web Interface**: Go to Upload page and upload your Excel file

3. **Edit Existing**: Modify `strategy_data.xlsx` directly

### Updating Price Data

Upload new CSV files through the Upload page with the same format as `Daily_data.csv`

---

## ⚙️ Configuration

### Backend Port
Default: 5000
To change, create `backend/.env`:
```
PORT=5000
```

### Frontend API URL
Default: http://localhost:5000
To change, create `frontend/.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🐛 Troubleshooting

### Backend won't start
- Check if port 5000 is in use
- Run `npm install` in backend folder
- Ensure `Daily_data.csv` exists in root directory

### Frontend shows no data
- Make sure backend is running
- Check if `strategy_data.xlsx` exists
- Look at browser console (F12) for errors

### Upload fails
- Verify file format (CSV for daily data, Excel for strategies)
- Check column names match expected format
- See backend console for detailed errors

---

## 📝 File Formats

### Daily Data (CSV)
Required columns: date, trading_symbol, ltp, volume, lot_size, base_symbol, option_type, strike, expiry_date

### Strategy Data (Excel)
Required columns: id, trading_symbol, base_symbol, entry_price, target_price, stop_loss, quantity, should_trade, entry_date, expiry_date, option_type, strike, strategy_name

---

## 🎯 Key Features Explained

### should_trade Column
- Set to 1 (or true) to include trade in portfolio calculations
- Set to 0 (or false) to exclude trade (but keep the data)
- Toggle this from the Trades page to test different scenarios

### Price Matching Logic
- System matches trades with prices by trading_symbol and entry_date
- If exact date match not found, uses most recent available price
- Calculates real-time P&L based on current prices

### Max Profit/Loss
- Max Profit = (target_price - entry_price) × quantity
- Max Loss = (entry_price - stop_loss) × quantity
- Helps you understand risk-reward for each trade

---

## 💡 Tips

1. **Test Scenarios**: Use the enable/disable toggle to test different portfolio combinations
2. **Track Performance**: Monitor the Dashboard for overall portfolio health
3. **Regular Updates**: Upload new price data regularly for accurate P&L
4. **Strategy Analysis**: Use the Holdings page to identify best/worst performers

---

## 🆘 Need Help?

Check the main README.md for detailed documentation, or:
- Look at browser console (F12) for frontend errors
- Check backend terminal for server-side errors
- Verify your CSV/Excel files match the expected format
