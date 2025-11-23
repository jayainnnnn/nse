# NSE-NFO Data Pipeline 📊

## Overview
This project fetches, processes, and stores NSE (National Stock Exchange) and NFO (Futures & Options) data with calculated option Greeks.

## 🏗️ Project Structure

```
📁 Project Root
├── 📄 master_controller.py        # Main orchestrator script
├── 📄 nse_hist.py                 # NSE data fetcher
├── 📄 nfo_hist.py                 # NFO options data fetcher
├── 📄 merge_nse_nfo.py            # Data merger & Greeks calculator
├── 📄 create_sample_data.py       # Sample data generator (for testing)
├── 📄 generate_52week_data.py     # 52-week data generator
├── 📄 run_simple_test.py          # Simple pipeline test runner
│
├── 📊 nse_instruments.csv         # NSE instrument master
├── 📊 nse_nfo_mapping.csv         # NSE-NFO symbol mapping
│
└── 📁 Output Files (Generated)
    ├── nse_historical_data_15days.csv
    ├── nfo_historical_data_15days.csv
    ├── nse_52week_high_low.csv
    ├── nse_historical_merged.csv
    └── nfo_historical_merged.csv
```

## 🚀 Quick Start

### Option 1: Run with Sample Data (No API Required)
```powershell
# Create sample data for testing
python create_sample_data.py

# Run the merge and calculate Greeks
python merge_nse_nfo.py

# Verify output
python run_simple_test.py
```

### Option 2: Fetch Live Data (Requires Kite API)
```powershell
# Run the complete pipeline
python master_controller.py
```

**You will be prompted for:**
- FROM date (YYYY-MM-DD or days back, e.g., 15)
- TO date (YYYY-MM-DD)
- Target expiry date (YYYY-MM-DD)
- Database push confirmation (y/n)

## 📋 Pipeline Steps

### Step 1: Fetch NSE Data
**Script:** `nse_hist.py`
- Fetches historical data for NSE stocks
- Calculates 52-week high/low values
- Outputs: `nse_historical_data.csv`

### Step 2: Fetch NFO Data
**Script:** `nfo_hist.py`
- Fetches options data for specific expiry dates
- Includes strike prices and lot sizes
- Outputs: `nfo_historical_data_15days.csv`

### Step 3: Merge & Calculate Greeks
**Script:** `merge_nse_nfo.py`
- Merges NSE and NFO data
- Parses option symbols
- Calculates option Greeks (Delta, Gamma, Vega, Theta)
- Calculates Implied Volatility
- Outputs: 
  - `nse_historical_merged.csv`
  - `nfo_historical_merged.csv`

### Step 4: Push to Database (Optional)
- Uploads merged data to Neon Postgres
- Uses UPSERT logic (ON CONFLICT)
- Table: `public.nse_nfo_dataset`

## 📊 Output Data Format

### NFO Merged Data (360 rows in sample)
**Columns (29 total):**
1. date
2. trading_symbol
3. instrument_token
4. ltp (Last Traded Price)
5. volume
6. lot_size
7. open, high, low, close
8. base_symbol
9. parsed_symbol
10. strike
11. option_type (c/p)
12. expiry_date
13. days_to_expiry
14. 52_week_high
15. 52_week_low
16. current_price
17. distance_from_52w_high_%
18. distance_from_52w_low_%
19. spot_price
20. **delta** (Option Greek)
21. **gamma** (Option Greek)
22. **vega** (Option Greek)
23. **theta** (Option Greek)
24. **implied_volatility**

### NSE Merged Data (75 rows in sample)
**Columns (16 total):**
- date, symbol, instrument_token
- ltp, volume
- 52_week_high, 52_week_low
- current_price
- distance_from_52w_high_%
- distance_from_52w_low_%

## 🔧 Requirements

### Python Packages
```bash
pip install kiteconnect pandas numpy psycopg2-binary py_vollib
```

### Required Files
- `nse_instruments.csv` - NSE instrument master list
- `nse_nfo_mapping.csv` - Symbol mapping between NSE and NFO

### API Credentials (for live data)
Update in scripts:
- `API_KEY`
- `API_SECRET`
- `EXISTING_ACCESS_TOKEN`

## ✅ Data Verification

The pipeline automatically verifies:
✓ File existence and row counts
✓ Column presence and data types
✓ Greeks calculation (Delta, Gamma, Vega, Theta)
✓ Implied Volatility computation
✓ Missing value checks
✓ Data format validation

## 🎯 Expected Output

```
✅ MERGE COMPLETED SUCCESSFULLY
============================================================
📁 NSE Output: nse_historical_merged.csv (75 records)
📁 NFO Output: nfo_historical_merged.csv (360 records)

Data includes:
- 15 days of historical data
- 5 NSE symbols
- 3 base symbols with options
- 180 Call options
- 180 Put options
- Calculated Greeks for all options
```

## 🔍 Data Quality Checks

All scripts include:
- ✅ Progress indicators
- ✅ Error handling and reporting
- ✅ Data type validation
- ✅ Missing value detection
- ✅ Record count verification
- ✅ Column presence checks

## 💾 Database Schema

### Table: `public.nse_nfo_dataset`
**Primary Key:** (date, symbol)
**Conflict Resolution:** UPSERT (UPDATE on conflict)

**Columns:**
- date, symbol, instrument_token
- ltp, volume, lot_size
- strike, option_type
- underlying_price, expiry_date, days_to_expiry
- 52_week_high_underlying_price
- delta, gamma, vega, theta
- implied_volatility

## 🐛 Troubleshooting

### Error: "No columns to parse from file"
**Solution:** CSV file is empty. Run `create_sample_data.py` or fetch fresh data.

### Error: "py_vollib not installed"
**Solution:** Greeks will be skipped. Install with: `pip install py_vollib`

### Error: "File not found"
**Solution:** Ensure required files exist:
- nse_instruments.csv
- nse_nfo_mapping.csv

### Error: "Authentication failed"
**Solution:** Update API credentials and access token.

## 📝 Notes

- All scripts include comprehensive comments and print statements
- Progress is displayed in real-time
- Emoji indicators show status: ✅ ❌ ⚠️ 📊 🔄
- Error messages include stack traces for debugging
- Sample data generator creates realistic test data

## 🎓 Usage Examples

### Example 1: Test with Sample Data
```powershell
python create_sample_data.py
python merge_nse_nfo.py
```

### Example 2: Fetch Last 15 Days
```powershell
python master_controller.py
# Enter: 15
# Enter: 2025-11-15
# Enter: 2025-11-28
# Enter: y (to push to database)
```

### Example 3: Custom Date Range
```powershell
python nse_hist.py 2025-11-01 2025-11-15
python nfo_hist.py 2025-11-01 2025-11-15 2025-11-28
python merge_nse_nfo.py
```

## 🏆 Features

✅ **Comprehensive Comments** - Every function documented
✅ **Progress Indicators** - Real-time status updates
✅ **Error Handling** - Graceful failure with clear messages
✅ **Data Validation** - Format and quality checks
✅ **Greeks Calculation** - All major option Greeks
✅ **Implied Volatility** - Calculated from market prices
✅ **Database Integration** - Automatic upload to Postgres
✅ **Sample Data** - Test without API access
✅ **Modular Design** - Each script can run independently

---

**Last Updated:** November 15, 2025
**Status:** ✅ Fully functional and tested
