import pandas as pd

# Check NFO data
try:
    nfo = pd.read_csv('nfo_historical_data_15days.csv')
    print(f"✓ NFO records: {len(nfo)}")
    print(f"✓ Unique symbols: {nfo['trading_symbol'].nunique()}")
    print(f"\nSample NFO data:")
    print(nfo[['date', 'trading_symbol', 'ltp', 'volume']].head(5))
    
    # Check base symbols
    nfo['base'] = nfo['trading_symbol'].str.extract(r'^([A-Z0-9]+)\d{2}[A-Z]{3}')
    print(f"\nUnique base symbols in NFO: {sorted(nfo['base'].unique())[:20]}")
except Exception as e:
    print(f"NFO data not found: {e}")

# Check NSE data
try:
    nse = pd.read_csv('nse_historical_data.csv')
    print(f"\n✓ NSE records: {len(nse)}")
    print(f"✓ Unique symbols: {nse['symbol'].nunique()}")
    print(f"\nNSE symbols:")
    print(sorted(nse['symbol'].unique())[:20])
except Exception as e:
    print(f"\nNSE data not found: {e}")
