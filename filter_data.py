"""
Filter NFO historical data by volume and date range
Usage: python filter_data.py [start_date] [end_date] [output_file]
Example: python filter_data.py 2025-11-01 2025-11-15 filtered_data.csv
"""

import pandas as pd
import sys
from datetime import datetime, timedelta

def filter_nfo_data(input_file='nfo_historical_merged.csv', 
                    start_date=None, 
                    end_date=None, 
                    output_file=None,
                    min_volume=1):
    """
    Filter NFO historical data by removing zero volume entries and selecting date range
    
    Parameters:
    - input_file: Source CSV file (default: nfo_historical_merged.csv)
    - start_date: Start date in YYYY-MM-DD format (default: 7 days ago)
    - end_date: End date in YYYY-MM-DD format (default: today)
    - output_file: Output CSV file name
    - min_volume: Minimum volume threshold (default: 1, excludes zero volume)
    """
    
    print(f"\n{'='*60}")
    print("NFO Data Filter - Volume & Date Range")
    print(f"{'='*60}\n")
    
    # Read the data
    print(f"📂 Reading data from: {input_file}")
    df = pd.read_csv(input_file)
    print(f"   Initial records: {len(df):,}")
    
    # Convert date column to datetime
    df['date'] = pd.to_datetime(df['date'])
    
    # Filter only c and p option types (Call and Put)
    if 'option_type' in df.columns:
        initial_count = len(df)
        df = df[df['option_type'].isin(['c', 'p'])].copy()
        filtered_count = initial_count - len(df)
        if filtered_count > 0:
            print(f"   ✓ Filtered out {filtered_count:,} records (only c/p options allowed)")
    
    # Set default dates if not provided
    if end_date is None:
        end_date = datetime.now().strftime('%Y-%m-%d')
    if start_date is None:
        start_date = (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d')
    
    # Convert string dates to datetime and match timezone of data
    start_dt = pd.to_datetime(start_date)
    end_dt = pd.to_datetime(end_date)
    
    # Match timezone if the data has timezone info
    if df['date'].dt.tz is not None:
        start_dt = start_dt.tz_localize(df['date'].dt.tz)
        end_dt = end_dt.tz_localize(df['date'].dt.tz)
    
    print(f"\n🗓️  Date Range: {start_date} to {end_date}")
    print(f"📊 Volume Filter: Excluding volume < {min_volume}")
    
    # Apply filters
    print("\n🔍 Applying filters...")
    
    # Filter by volume (exclude zero volume)
    df_filtered = df[df['volume'] >= min_volume].copy()
    volume_removed = len(df) - len(df_filtered)
    print(f"   ✓ Removed {volume_removed:,} records with volume < {min_volume}")
    
    # Filter by date range
    df_filtered = df_filtered[(df_filtered['date'] >= start_dt) & 
                               (df_filtered['date'] <= end_dt)]
    date_filtered = len(df) - len(df_filtered) - volume_removed
    print(f"   ✓ Removed {date_filtered:,} records outside date range")
    
    # Round float columns to 4 decimal places for readability
    print(f"   ✓ Rounding float values to 4 decimal places")
    float_columns = df_filtered.select_dtypes(include=['float64']).columns
    for col in float_columns:
        df_filtered[col] = df_filtered[col].round(4)
    
    # Convert date to simple format (remove timezone, keep only date)
    print(f"   ✓ Formatting dates (YYYY-MM-DD)")
    df_filtered['date'] = df_filtered['date'].dt.strftime('%Y-%m-%d')
    
    # Remove unnecessary columns
    columns_to_remove = ['instrument_token', 'parsed_symbol']
    columns_to_remove = [col for col in columns_to_remove if col in df_filtered.columns]
    if columns_to_remove:
        df_filtered = df_filtered.drop(columns=columns_to_remove)
        print(f"   ✓ Removed columns: {', '.join(columns_to_remove)}")
    
    # Auto-generate output filename with date range if not provided
    if output_file is None:
        output_file = f"filtered_data_{start_date}_to_{end_date}.csv"
    
    # Summary statistics
    print(f"\n📈 Filtered Data Summary:")
    print(f"   Total records: {len(df_filtered):,}")
    print(f"   Unique symbols: {df_filtered['trading_symbol'].nunique():,}")
    print(f"   Date range: {df_filtered['date'].min()} to {df_filtered['date'].max()}")
    print(f"   Volume range: {df_filtered['volume'].min():,} to {df_filtered['volume'].max():,}")
    print(f"   Average volume: {df_filtered['volume'].mean():,.0f}")
    if 'option_type' in df_filtered.columns:
        print(f"   Option types: {', '.join(df_filtered['option_type'].unique())}")
    
    # Show top traded symbols
    print(f"\n🔝 Top 10 Most Traded Symbols (by total volume):")
    top_symbols = df_filtered.groupby('trading_symbol')['volume'].sum().sort_values(ascending=False).head(10)
    for symbol, vol in top_symbols.items():
        print(f"   {symbol:<20} Volume: {vol:>15,}")
    
    # Save filtered data
    df_filtered.to_csv(output_file, index=False)
    print(f"\n💾 Filtered data saved to: {output_file}")
    print(f"{'='*60}\n")
    
    return df_filtered

def main():
    """Main function to handle command line arguments"""
    
    if len(sys.argv) > 1 and sys.argv[1] in ['-h', '--help', 'help']:
        print(__doc__)
        print("\nOptions:")
        print("  No arguments: Filter last 7 days, exclude zero volume")
        print("  start_date end_date: Filter specific date range")
        print("  start_date end_date output_file: Specify custom output file")
        print("\nExamples:")
        print("  python filter_data.py")
        print("  python filter_data.py 2025-11-01 2025-11-15")
        print("  python filter_data.py 2025-11-01 2025-11-15 my_filtered_data.csv")
        return
    
    # Parse command line arguments
    start_date = sys.argv[1] if len(sys.argv) > 1 else None
    end_date = sys.argv[2] if len(sys.argv) > 2 else None
    output_file = sys.argv[3] if len(sys.argv) > 3 else None
    
    try:
        filter_nfo_data(
            start_date=start_date,
            end_date=end_date,
            output_file=output_file
        )
    except FileNotFoundError:
        print("❌ Error: nfo_historical_merged.csv not found!")
        print("   Make sure the file exists in the current directory.")
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
