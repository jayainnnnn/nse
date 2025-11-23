"""
NFO (Futures & Options) Historical Data Fetcher
================================================
This script fetches historical data for NFO options:
- Options data for specific expiry dates
- Strike prices, lot sizes, trading symbols
- Historical price and volume data

Dependencies: kiteconnect, pandas
"""

from kiteconnect import KiteConnect
import pandas as pd
from datetime import datetime, timedelta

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

def fetch_nfo_data(from_date, to_date, target_expiry="2025-11-25"):
    """
    Fetch NFO options historical data for a specific expiry date
    
    Args:
        from_date: Start date for data fetch
        to_date: End date for data fetch
        target_expiry: Target expiry date for options (default: 2025-11-25)
    
    Output: nfo_historical_data_15days.csv with columns:
        - date, trading_symbol, instrument_token
        - ltp, volume, lot_size
    
    Returns: DataFrame with combined NFO data
    """
    try:
        print("\n" + "="*60)
        print("📊 FETCHING NFO HISTORICAL DATA")
        print("="*60)
        
        # Get all NFO instruments
        print("📂 Loading NFO instruments...")
        nfo_instruments = pd.DataFrame(kite.instruments("NFO"))
        print(f"   ✓ Loaded {len(nfo_instruments)} total NFO instruments")
        
        # Load lot size information
        print("📂 Loading lot size data...")
        try:
            lot_size_df = pd.read_csv('nfo_instruments.csv')[['tradingsymbol', 'lot_size']]
            lot_size_map = dict(zip(lot_size_df['tradingsymbol'], lot_size_df['lot_size']))
            print(f"   ✓ Loaded lot sizes for {len(lot_size_map)} instruments")
        except:
            lot_size_map = {}
            print("   ⚠ Warning: Could not load lot size data")
        
        # Filter instruments for target expiry date - GET ALL OPTIONS (CE/PE)
        target_exp = pd.Timestamp(target_expiry)
        filt = (
            (pd.to_datetime(nfo_instruments["expiry"]) == target_exp) &
            (nfo_instruments["instrument_type"].isin(['CE', 'PE']))
        )
        nfo_df = nfo_instruments[filt].reset_index(drop=True)
        
        print(f"\n🎯 Target Expiry Date: {target_expiry}")
        print(f"📊 Filtered to {len(nfo_df)} NFO options (CE/PE)")
        print(f"📊 This includes ALL symbols with options for this expiry")
        print(f"📅 Date Range: {from_date.date()} to {to_date.date()}")
        print(f"⏰ Estimated time: ~{len(nfo_df) * 0.1 / 60:.1f} minutes")
        print(f"\n🔄 Starting data fetch for ALL options...\n")
        
        # Fetch historical data for each instrument
        all_data = []
        success_count = 0
        error_count = 0
        
        for idx, row in nfo_df.iterrows():
            # Progress indicator every 100 instruments
            if (idx + 1) % 100 == 0:
                print(f"   ⏳ Progress: {idx + 1}/{len(nfo_df)} instruments processed ({success_count} successful, {error_count} errors)")
            
            try:
                # Fetch historical data
                hist = kite.historical_data(
                    instrument_token=row['instrument_token'],
                    from_date=from_date,
                    to_date=to_date,
                    interval="day"
                )
                
                if hist:
                    # Convert to DataFrame and add metadata
                    df = pd.DataFrame(hist)
                    df['trading_symbol'] = row['tradingsymbol']
                    df['instrument_token'] = row['instrument_token']
                    df['ltp'] = df['close']  # Last Traded Price
                    df['lot_size'] = lot_size_map.get(row['tradingsymbol'], None)
                    all_data.append(df)
                    success_count += 1
            except:
                error_count += 1
                pass
        
        # Combine all data
        if all_data:
            print(f"\n📊 Combining data from {len(all_data)} instruments...")
            combined = pd.concat(all_data, ignore_index=True)
            
            # Select and order columns
            cols = ['date', 'trading_symbol', 'instrument_token', 'ltp', 'volume', 'lot_size']
            combined = combined[cols].sort_values(['date', 'trading_symbol'])
            
            # Save to CSV
            output = "nfo_historical_data_15days.csv"
            combined.to_csv(output, index=False)
            
            print("\n" + "="*60)
            print("✅ NFO DATA FETCH COMPLETED")
            print("="*60)
            print(f"📁 Output File: {output}")
            print(f"📊 Total Records: {len(combined)}")
            print(f"📋 Columns: {', '.join(combined.columns.tolist())}")
            print(f"✓ Successful: {success_count} instruments")
            print(f"❌ Errors: {error_count} instruments")
            print(f"📅 Date Range: {combined['date'].min()} to {combined['date'].max()}")
            print("="*60)
            
            return combined
        else:
            print("\n❌ No data fetched!")
            return None
            
    except Exception as e:
        print(f"\n❌ Critical Error: {e}")
        import traceback
        traceback.print_exc()
        return None

if __name__ == "__main__":
    """
    Main execution flow:
    1. Authenticate with KiteConnect (using existing token or fresh login)
    2. Parse command line arguments for date range and expiry
    3. Fetch NFO historical data
    """
    import sys
    
    print("\n" + "🚀 "*20)
    print("NFO HISTORICAL DATA FETCHER")
    print("🚀 "*20)
    
    # Try existing token first, then login if it fails
    if EXISTING_ACCESS_TOKEN:
        try:
            print(f"\n✓ Trying existing access token...")
            kite.set_access_token(EXISTING_ACCESS_TOKEN)
            # Test the token
            kite.profile()
            print(f"✓ Existing token is valid!")
        except Exception as e:
            print(f"⚠ Existing token failed: {e}")
            print("\nNeed fresh authentication...")
            EXISTING_ACCESS_TOKEN = login()
            if not EXISTING_ACCESS_TOKEN:
                sys.exit(1)
    else:
        print("\n⚠ No existing token found. Initiating login...")
        EXISTING_ACCESS_TOKEN = login()
        if not EXISTING_ACCESS_TOKEN:
            sys.exit(1)
    
    if EXISTING_ACCESS_TOKEN:
        # Parse command line arguments
        if len(sys.argv) >= 4:
            from_date = datetime.strptime(sys.argv[1], "%Y-%m-%d")
            to_date = datetime.strptime(sys.argv[2], "%Y-%m-%d")
            target_expiry = sys.argv[3]
            
            print(f"\n📅 Date Range: {from_date.strftime('%Y-%m-%d')} to {to_date.strftime('%Y-%m-%d')}")
            print(f"🎯 Target Expiry: {target_expiry}")
        else:
            print("\n❌ Error: Missing arguments")
            print("Usage: python nfo_hist.py <from_date> <to_date> <target_expiry>")
            print("Example: python nfo_hist.py 2025-11-01 2025-11-15 2025-11-25")
            sys.exit(1)
        
        # Fetch data
        fetch_nfo_data(from_date, to_date, target_expiry)
    else:
        print("\n❌ Authentication failed. Cannot proceed.")
        sys.exit(1)

