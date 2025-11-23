"""
Download NFO instruments and check available expiry dates
"""
from kiteconnect import KiteConnect
import pandas as pd
from datetime import datetime

# Initialize Kite Connect
api_key = "psh8upjjdhvmfqan"
access_token = "FdAkVRbqbg3edgagYIhdv6BXdNWuUwa1"

kite = KiteConnect(api_key=api_key)
kite.set_access_token(access_token)

print("📥 Downloading NFO instruments...")
instruments = kite.instruments("NFO")
df = pd.DataFrame(instruments)

# Save to CSV
df.to_csv('nfo_instruments.csv', index=False)
print(f"✓ Saved {len(df)} NFO instruments to nfo_instruments.csv")

# Filter options only
options_df = df[df['instrument_type'] == 'OPT'].copy()
print(f"\n📊 Total OPT instruments: {len(options_df)}")

# Check expiry dates
if len(options_df) > 0:
    print("\n📅 Top 10 available expiry dates:")
    expiry_counts = options_df['expiry'].value_counts().head(10)
    for expiry, count in expiry_counts.items():
        print(f"   {expiry}: {count} options")
    
    # Check specific symbols
    print("\n🎯 Checking NIFTY options:")
    nifty_opts = options_df[options_df['tradingsymbol'].str.startswith('NIFTY')]
    if len(nifty_opts) > 0:
        print(f"   Total NIFTY options: {len(nifty_opts)}")
        print(f"   Expiries: {sorted(nifty_opts['expiry'].unique())[:5]}")
        print(f"   Sample symbols: {nifty_opts['tradingsymbol'].head().tolist()}")
else:
    print("❌ No options found!")

print("\n✓ Done!")
