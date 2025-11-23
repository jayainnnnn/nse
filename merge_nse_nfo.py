"""
NSE-NFO Data Merger & Greeks Calculator
========================================
This script merges NSE and NFO historical data and calculates:
- Option Greeks (Delta, Gamma, Vega, Theta)
- Implied Volatility
- Days to expiry
- Distance from 52-week high/low

Dependencies: pandas, numpy, py_vollib
"""

import pandas as pd
import numpy as np
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

# Try importing Greeks calculation libraries
try:
    from py_vollib.black_scholes.greeks.analytical import delta, gamma, vega, theta
    from py_vollib.black_scholes.implied_volatility import implied_volatility
    GREEKS_AVAILABLE = True
    print("✓ Greeks calculation library available (py_vollib)")
except ImportError:
    GREEKS_AVAILABLE = False
    print("⚠ Warning: py_vollib not installed. Greeks will not be calculated.")
    print("  Install with: pip install py_vollib")

def parse_option_symbol(trading_symbol):
    """
    Parse option trading symbol to extract components
    
    Format: SYMBOL25NOV25000CE
    Example: NIFTY25NOV25000CE -> base=NIFTY, strike=25000, type=CE, expiry=Nov 2025
    
    Args:
        trading_symbol: Option trading symbol string
    
    Returns:
        Tuple of (base_symbol, strike, option_type, expiry_date)
    """
    import re
    from calendar import monthrange
    
    # Match pattern: BASE + YY + MONTH + STRIKE + CE/PE
    match = re.match(r'^([A-Z0-9]+)(\d{2})([A-Z]{3})(\d+)(CE|PE)$', trading_symbol)
    if match:
        base_symbol = match.group(1)
        year = int('20' + match.group(2))  # Convert YY to YYYY
        month_str = match.group(3)
        strike = float(match.group(4))
        option_type = 'c' if match.group(5) == 'CE' else 'p'  # Call or Put
        
        # Month abbreviation mapping
        month_map = {'JAN': 1, 'FEB': 2, 'MAR': 3, 'APR': 4, 'MAY': 5, 'JUN': 6, 
                     'JUL': 7, 'AUG': 8, 'SEP': 9, 'OCT': 10, 'NOV': 11, 'DEC': 12}
        month = month_map.get(month_str, 1)
        
        try:
            # Calculate expiry date (last Thursday of the month)
            last_day = monthrange(year, month)[1]
            expiry_date = datetime(year, month, last_day)
            # Move back to last Thursday
            while expiry_date.weekday() != 3:  # 3 = Thursday
                expiry_date = expiry_date.replace(day=expiry_date.day - 1)
            return base_symbol, strike, option_type, expiry_date
        except:
            return None, None, None, None
    return None, None, None, None

def calculate_greeks(row, spot_price, risk_free_rate=0.07):
    """
    Calculate option Greeks using Black-Scholes model
    
    Args:
        row: DataFrame row with option data
        spot_price: Current underlying asset price
        risk_free_rate: Risk-free interest rate (default: 7%)
    
    Returns:
        Tuple of (delta, gamma, vega, theta, implied_volatility)
    """
    try:
        S = spot_price  # Spot price
        K = row['strike']  # Strike price
        t = row['days_to_expiry'] / 365.0  # Time to expiry in years
        r = risk_free_rate  # Risk-free rate
        sigma = row.get('implied_vol', 0.25)  # Volatility (default 25%)
        flag = row['option_type']  # 'c' for call, 'p' for put
        
        # Validate inputs
        if t <= 0 or pd.isna(K) or pd.isna(S) or S <= 0 or K <= 0:
            return None, None, None, None, None
        
        # Calculate Greeks
        d = delta(flag, S, K, t, r, sigma)
        g = gamma(flag, S, K, t, r, sigma)
        v = vega(flag, S, K, t, r, sigma)
        th = theta(flag, S, K, t, r, sigma)
        
        # Calculate implied volatility from market price
        try:
            market_price = row['close']
            iv = implied_volatility(market_price, S, K, t, r, flag) if market_price > 0 and not pd.isna(market_price) else sigma
        except:
            iv = sigma
        
        return d, g, v, th, iv
    except:
        return None, None, None, None, None

def merge_nse_nfo_data():
    """
    Main function to merge NSE and NFO data with Greeks calculation
    
    Process:
    1. Load NSE and NFO historical data
    2. Load 52-week high/low data
    3. Merge NSE data with 52-week stats
    4. Parse option symbols and extract components
    5. Merge NFO data with underlying prices
    6. Calculate option Greeks
    7. Save merged datasets
    
    Output files:
    - nse_historical_merged.csv: NSE stocks with 52-week data
    - nfo_historical_merged.csv: Options with Greeks and underlying data
    """
    print("\n" + "="*60)
    print("🔄 MERGING NSE & NFO DATA")
    print("="*60)
    
    # ==================== LOAD DATA ====================
    print("\n📂 Loading input files...")
    try:
        nse_historical = pd.read_csv('nse_historical_data.csv')
        print(f"   ✓ NSE Historical: {len(nse_historical)} records")
    except FileNotFoundError:
        print("   ❌ nse_historical_data.csv not found!")
        return None, None
    
    try:
        nfo_historical = pd.read_csv('nfo_historical_data_15days.csv')
        print(f"   ✓ NFO Historical: {len(nfo_historical)} records")
    except FileNotFoundError:
        print("   ❌ nfo_historical_data_15days.csv not found!")
        return None, None
    
    # 52-week data is already in NSE historical file
    week52_data = nse_historical[['symbol', '52_week_high', '52_week_low']].drop_duplicates()
    print(f"   ✓ 52-Week Data: {len(week52_data)} symbols")
    
    print(f"\n📊 Total: {len(nse_historical)} NSE + {len(nfo_historical)} NFO records")
    
    # ==================== PREPARE NSE DATA ====================
    print("\n📊 Preparing NSE data with 52-week stats...")
    # Calculate distance metrics if not already present
    if 'distance_from_52w_high_%' not in nse_historical.columns:
        nse_historical['distance_from_52w_high_%'] = ((nse_historical['52_week_high'] - nse_historical['ltp']) / nse_historical['52_week_high'] * 100).round(2)
        nse_historical['distance_from_52w_low_%'] = ((nse_historical['ltp'] - nse_historical['52_week_low']) / nse_historical['52_week_low'] * 100).round(2)
    
    nse_merged = nse_historical.copy()
    print(f"   ✓ NSE data prepared: {len(nse_merged)} records")
    
    # ==================== PARSE OPTION SYMBOLS ====================
    print("\n🔍 Parsing option trading symbols...")
    nfo_historical['base_symbol'] = nfo_historical['trading_symbol'].str.extract(r'^([A-Z]+)')[0]
    
    option_details = nfo_historical['trading_symbol'].apply(parse_option_symbol)
    nfo_historical['parsed_symbol'] = option_details.apply(lambda x: x[0])
    nfo_historical['strike'] = option_details.apply(lambda x: x[1])
    nfo_historical['option_type'] = option_details.apply(lambda x: x[2])
    nfo_historical['expiry_date'] = option_details.apply(lambda x: x[3])
    
    # Calculate days to expiry
    nfo_historical['date_parsed'] = pd.to_datetime(nfo_historical['date']).dt.tz_localize(None)
    nfo_historical['expiry_date'] = pd.to_datetime(nfo_historical['expiry_date']).dt.tz_localize(None)
    nfo_historical['days_to_expiry'] = (nfo_historical['expiry_date'] - nfo_historical['date_parsed']).dt.days
    
    print(f"   ✓ Parsed {len(nfo_historical)} option symbols")
    print(f"   ✓ Unique base symbols: {nfo_historical['base_symbol'].nunique()}")
    print(f"   ✓ Call options: {(nfo_historical['option_type'] == 'c').sum()}")
    print(f"   ✓ Put options: {(nfo_historical['option_type'] == 'p').sum()}")
    
    # ==================== MERGE NFO DATA ====================
    print("\n🔗 Merging NFO data with underlying prices...")
    # Use symbol or nfo_symbol from NSE data for matching
    nse_lookup = nse_historical[['symbol', 'ltp', '52_week_high', '52_week_low']].copy()
    nse_lookup = nse_lookup.rename(columns={'symbol': 'base_symbol', 'ltp': 'underlying_price'})
    
    nfo_merged = nfo_historical.merge(
        nse_lookup,
        on='base_symbol', how='left'
    )
    print(f"   ✓ NFO merge complete: {len(nfo_merged)} records")
    print(f"   ✓ Matched with underlying: {nfo_merged['underlying_price'].notna().sum()} records")
    
    # ==================== CALCULATE GREEKS ====================
    if GREEKS_AVAILABLE:
        print("\n🧮 Calculating Option Greeks...")
        
        # Map spot prices
        spot_prices = nse_lookup.set_index('base_symbol')['underlying_price'].to_dict()
        nfo_merged['spot_price'] = nfo_merged['base_symbol'].map(spot_prices)
        
        # Filter valid rows for Greeks calculation
        valid_for_greeks = (nfo_merged['strike'].notna() & nfo_merged['option_type'].notna() & 
                           (nfo_merged['days_to_expiry'] > 0) & (nfo_merged['spot_price'] > 0))
        
        print(f"   ✓ Valid rows for Greeks: {valid_for_greeks.sum()}/{len(nfo_merged)}")
        
        # Apply Greeks calculation
        def calc_greeks_row(row):
            d, g, v, th, iv = calculate_greeks(row, row['spot_price'])
            return pd.Series([d, g, v, th, iv])
        
        print("   ⏳ Computing Greeks (this may take a moment)...")
        greeks_df = nfo_merged[valid_for_greeks].apply(calc_greeks_row, axis=1)
        greeks_df.columns = ['delta', 'gamma', 'vega', 'theta', 'implied_volatility']
        
        # Initialize columns
        nfo_merged['delta'] = np.nan
        nfo_merged['gamma'] = np.nan
        nfo_merged['vega'] = np.nan
        nfo_merged['theta'] = np.nan
        nfo_merged['implied_volatility'] = np.nan
        
        # Assign calculated values
        nfo_merged.loc[valid_for_greeks, ['delta', 'gamma', 'vega', 'theta', 'implied_volatility']] = greeks_df.values
        print(f"   ✓ Greeks calculated successfully!")
    else:
        print("\n⚠ Skipping Greeks calculation (py_vollib not available)")
    
    # ==================== CLEAN DATA ====================
    print("\n🧹 Cleaning data...")
    
    # Remove futures (keep only options)
    initial_count = len(nfo_merged)
    nfo_merged = nfo_merged[~nfo_merged['trading_symbol'].str.endswith('FUT', na=False)]
    print(f"   ✓ Removed {initial_count - len(nfo_merged)} futures contracts")
    
    # Remove rows with missing data
    nse_before = len(nse_merged)
    nfo_before = len(nfo_merged)
    nfo_merged = nfo_merged.dropna()
    nse_merged = nse_merged.dropna()
    print(f"   ✓ NSE: Removed {nse_before - len(nse_merged)} rows with missing data")
    print(f"   ✓ NFO: Removed {nfo_before - len(nfo_merged)} rows with missing data")
    
    # ==================== SAVE OUTPUT ====================
    print("\n💾 Saving output files...")
    nse_merged.to_csv('nse_historical_merged.csv', index=False)
    nfo_merged.to_csv('nfo_historical_merged.csv', index=False)
    
    print("\n" + "="*60)
    print("✅ MERGE COMPLETED SUCCESSFULLY")
    print("="*60)
    print(f"📁 NSE Output: nse_historical_merged.csv ({len(nse_merged)} records)")
    print(f"   Columns: {', '.join(nse_merged.columns.tolist()[:5])}...")
    print(f"\n📁 NFO Output: nfo_historical_merged.csv ({len(nfo_merged)} records)")
    print(f"   Columns: {', '.join(nfo_merged.columns.tolist()[:5])}...")
    print("="*60)
    
    return nse_merged, nfo_merged

if __name__ == "__main__":
    print("\n" + "🚀 "*20)
    print("NSE-NFO DATA MERGER & GREEKS CALCULATOR")
    print("🚀 "*20)
    
    merge_nse_nfo_data()
