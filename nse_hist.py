# -*- coding: utf-8 -*-
"""
NSE Historical Data Fetcher
=============================
This script fetches historical data for NSE stocks including:
- Last Trading Price (LTP)
- 52-week high and low values
- Current volume and price data

Dependencies: kiteconnect, pandas
"""

from kiteconnect import KiteConnect
import pandas as pd
from datetime import datetime, timedelta
import time
import sys

# ==================== API CREDENTIALS ====================
API_KEY = "psh8upjjdhvmfqan"
API_SECRET = "eew6bqyh6n6ud4nm81i4z6g4lwjuguo0"
EXISTING_ACCESS_TOKEN = "P66Lfzw606bE83Gqx6tXz3dzH8LjZL9j"

# Initialize KiteConnect instance
kite = KiteConnect(api_key=API_KEY)

def login():
    """
    Authenticate with KiteConnect API
    Returns: access_token (str) or None if authentication fails
    """
    try:
        print("\n" + "="*60)
        print("🔐 KITE CONNECT AUTHENTICATION")
        print("="*60)
        
        # Generate login URL
        login_url = kite.login_url()
        print("📋 Follow these steps:")
        print("1. Open this URL in browser:")
        print(f"\n{login_url}\n")
        print("2. Login with Zerodha credentials")
        print("3. Copy the FULL redirect URL after login")
        print("="*60)
        
        # Get request token from user
        full_url = input("\n➤ Paste redirect URL here: ").strip()
        request_token = full_url.split("request_token=")[1].split("&")[0]
        
        # Generate session and get access token
        data = kite.generate_session(request_token, api_secret=API_SECRET)
        access_token = data["access_token"]
        
        print(f"\n✓ Authentication successful!")
        print(f"Access Token: {access_token}")
        
        kite.set_access_token(access_token)
        return access_token
    except Exception as e:
        print(f"❌ Authentication Error: {e}")
        return None

def fetch_nse_data(from_date, to_date):
    """
    Fetch NSE historical data with 52-week high/low calculations
    
    Args:
        from_date: Start date for data fetch
        to_date: End date for data fetch
    
    Output: nse_historical_data.csv with columns:
        - date, symbol, nfo_symbol, instrument_token
        - ltp, volume, 52_week_high, 52_week_low
    """
    try:
        print("\n" + "="*60)
        print("📊 FETCHING NSE HISTORICAL DATA")
        print("="*60)
        
        # Load mapping file
        print("\n📂 Loading NSE-NFO mapping...")
        mapping_df = pd.read_csv("nse_nfo_mapping.csv")
        print(f"   ✓ Loaded {len(mapping_df)} symbol mappings")
        print(f"   ✓ Processing ALL {len(mapping_df)} symbols from mapping")
        
        # Get NFO instruments
        print("📂 Loading NFO instruments...")
        nfo_instruments = kite.instruments("NFO")
        nfo_df = pd.DataFrame(nfo_instruments)
        indices_df = nfo_df[nfo_df['segment'] == 'NFO-OPT']
        indices_name_map = dict(zip(indices_df['name'], indices_df['instrument_token']))
        print(f"   ✓ Loaded {len(indices_df)} NFO-OPT instruments")
        
        # Get NSE instruments
        print("📂 Loading NSE instruments...")
        nse_instruments_df = pd.read_csv("nse_instruments.csv")
        nse_token_map = dict(zip(nse_instruments_df['tradingsymbol'], nse_instruments_df['instrument_token']))
        print(f"   ✓ Loaded {len(nse_instruments_df)} NSE instruments")
        
        # Fetch historical data for each symbol
        print(f"\n🔄 Fetching historical data for {len(mapping_df)} symbols...")
        print(f"   Date Range: {from_date.date()} to {to_date.date()}")
        print(f"   (Fetching 1 year back for 52-week calculations)\n")
        
        week_52_data = []
        for idx, row in mapping_df.iterrows():
            nse_symbol = row['nse_symbol']
            nfo_symbol = row['nfo_symbol']
            
            # For INDICES, use NFO symbol to fetch from indices
            if row['nse_exchange'] == 'INDICES':
                # Try to get index data using NFO symbol from indices
                if nfo_symbol in indices_name_map:
                    instrument_token = indices_name_map[nfo_symbol]
                    try:
                        # Fetch index data
                        year_back = from_date - timedelta(days=365)
                        historical_data = kite.historical_data(instrument_token, year_back, to_date, "day")
                        df_hist = pd.DataFrame(historical_data)
                        
                        if not df_hist.empty:
                            # Calculate 52-week high and low
                            df_hist['date'] = pd.to_datetime(df_hist['date'])
                            max_date = df_hist['date'].max()
                            year_back_date = max_date - timedelta(days=365)
                            df_year = df_hist[df_hist['date'] >= year_back_date]
                            
                            week_52_high = df_year['high'].max()
                            week_52_low = df_year['low'].min()
                            latest_row = df_hist[df_hist['date'] == max_date].iloc[0]
                            
                            week_52_data.append({
                                'date': max_date.strftime('%Y-%m-%d'),
                                'symbol': nfo_symbol,  # Use NFO symbol for indices
                                'nfo_symbol': nfo_symbol,
                                'instrument_token': instrument_token,
                                'ltp': latest_row['close'],
                                'volume': latest_row['volume'],
                                '52_week_high': week_52_high,
                                '52_week_low': week_52_low
                            })
                            
                            print(f"   ✓ [{idx+1}/{len(mapping_df)}] {nfo_symbol:15s} (INDEX) | LTP: {latest_row['close']:8.2f} | 52W-High: {week_52_high:8.2f}")
                        
                        time.sleep(0.1)
                    except Exception as e:
                        print(f"   ❌ [{idx+1}/{len(mapping_df)}] {nfo_symbol:15s} (INDEX) | Error: {e}")
                else:
                    print(f"   ⚠ [{idx+1}/{len(mapping_df)}] {nfo_symbol:15s} (INDEX) | Not found in NFO instruments")
                continue
            
            if nse_symbol in nse_token_map:
                instrument_token = nse_token_map[nse_symbol]
                
                try:
                    # Fetch 1 year of data for 52-week calculations
                    year_back = from_date - timedelta(days=365)
                    historical_data = kite.historical_data(instrument_token, year_back, to_date, "day")
                    df_hist = pd.DataFrame(historical_data)
                    
                    if not df_hist.empty:
                        # Calculate 52-week high and low
                        df_hist['date'] = pd.to_datetime(df_hist['date'])
                        max_date = df_hist['date'].max()
                        year_back_date = max_date - timedelta(days=365)
                        df_year = df_hist[df_hist['date'] >= year_back_date]
                        
                        week_52_high = df_year['high'].max()
                        week_52_low = df_year['low'].min()
                        
                        # Get latest trading data
                        latest_row = df_hist[df_hist['date'] == max_date].iloc[0]
                        
                        week_52_data.append({
                            'date': max_date.strftime('%Y-%m-%d'),
                            'symbol': nse_symbol,
                            'nfo_symbol': nfo_symbol,
                            'instrument_token': instrument_token,
                            'ltp': latest_row['close'],
                            'volume': latest_row['volume'],
                            '52_week_high': week_52_high,
                            '52_week_low': week_52_low
                        })
                        
                        print(f"   ✓ [{idx+1}/{len(mapping_df)}] {nse_symbol:15s} | LTP: {latest_row['close']:8.2f} | 52W-High: {week_52_high:8.2f}")
                    
                    # Rate limiting to avoid API throttling
                    time.sleep(0.1)
                    
                except Exception as e:
                    print(f"   ❌ [{idx+1}/{len(mapping_df)}] {nse_symbol:15s} | Error: {e}")
            else:
                print(f"   ⚠ [{idx+1}/{len(mapping_df)}] {nse_symbol:15s} | Symbol not found in instruments")
        
        # Save to CSV
        df_result = pd.DataFrame(week_52_data)
        df_result.to_csv('nse_historical_data.csv', index=False)
        
        print("\n" + "="*60)
        print("✅ NSE DATA FETCH COMPLETED")
        print("="*60)
        print(f"📁 Output File: nse_historical_data.csv")
        print(f"📊 Total Records: {len(df_result)}")
        print(f"📋 Columns: {', '.join(df_result.columns.tolist())}")
        print("="*60)
        
    except Exception as e:
        print(f"\n❌ Critical Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    """
    Main execution flow:
    1. Authenticate with KiteConnect
    2. Parse command line arguments for date range
    3. Fetch NSE historical data
    """
    print("\n" + "="*60)
    print("NSE HISTORICAL DATA FETCHER")
    print("="*60)
    
    # Try existing token first, then login if it fails
    if EXISTING_ACCESS_TOKEN:
        try:
            print(f"\n+ Trying existing access token...")
            kite.set_access_token(EXISTING_ACCESS_TOKEN)
            # Test the token
            kite.profile()
            print(f"+ Existing token is valid!")
        except Exception as e:
            print(f"! Existing token failed: {e}")
            print("\nNeed fresh authentication...")
            access_token = login()
            if not access_token:
                sys.exit(1)
    else:
        access_token = login()
        if not access_token:
            sys.exit(1)
    
    # Parse command line arguments
    if len(sys.argv) >= 3:
        from_date_str = sys.argv[1]
        to_date_str = sys.argv[2]
        from_date = datetime.strptime(from_date_str, '%Y-%m-%d')
        to_date = datetime.strptime(to_date_str, '%Y-%m-%d')
        
        print(f"\nDate Range: {from_date.strftime('%Y-%m-%d')} to {to_date.strftime('%Y-%m-%d')}")
    else:
        print("\nERROR: Missing arguments")
        print("Usage: python nse_hist.py <from_date> <to_date>")
        print("Example: python nse_hist.py 2025-11-01 2025-11-15")
        sys.exit(1)
    
    # Fetch data
    fetch_nse_data(from_date, to_date)

