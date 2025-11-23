import pandas as pd
from kiteconnect import KiteConnect

kite = KiteConnect(api_key='psh8upjjdhvmfqan')
kite.set_access_token('FdAkVRbqbg3edgagYIhdv6BXdNWuUwa1')

print("Downloading NFO instruments...")
instruments = kite.instruments('NFO')
df = pd.DataFrame(instruments)
df.to_csv('nfo_instruments.csv', index=False)

print(f"\nTotal instruments: {len(df)}")
print(f"\nInstrument types:")
print(df['instrument_type'].value_counts())

# Check for options
opts = df[df['instrument_type'] == 'OPT']
print(f"\nTotal options: {len(opts)}")

if len(opts) > 0:
    print("\nSample option symbols:")
    print(opts[['tradingsymbol', 'expiry', 'strike', 'instrument_type']].head(10))
    print(f"\nAvailable expiries:")
    print(opts['expiry'].value_counts().head(10))
else:
    # Check futures
    fut = df[df['instrument_type'] == 'FUT']
    print(f"\nFutures found: {len(fut)}")
    if len(fut) > 0:
        print("\nSample futures:")
        print(fut[['tradingsymbol', 'expiry']].head(5))
