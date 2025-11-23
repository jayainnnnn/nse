"""
Master Controller - Data Pipeline Orchestrator
==============================================
This script orchestrates the complete data pipeline:
1. Fetch NSE historical data (52-week high/low)
2. Fetch NFO options data
3. Merge and calculate Greeks
4. Push to Neon Postgres database

Dependencies: subprocess, pandas, psycopg2
"""

import subprocess
import sys
from datetime import datetime, timedelta
import pandas as pd
import psycopg2
from psycopg2.extras import execute_values

# ==================== DATABASE CONFIGURATION ====================
DB_CONNECTION_STRING = "postgresql://neondb_owner:npg_uZDrl2ch1bHp@ep-royal-field-adezm0ju-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"

def run_script(script_name, *args):
    """
    Execute a Python script as a subprocess with arguments
    
    Args:
        script_name: Name of the Python script to run
        *args: Command line arguments to pass to the script
    
    Returns:
        bool: True if script executed successfully, False otherwise
    """
    print(f"\n{'='*60}")
    print(f"▶ Running: {script_name}")
    if args:
        print(f"  Arguments: {', '.join(args)}")
    print(f"{'='*60}")
    
    # Build command with Python interpreter and script
    cmd = [sys.executable, script_name] + list(args)
    
    # Execute script
    result = subprocess.run(cmd)
    
    if result.returncode != 0:
        print(f"\n❌ Error: Script failed with exit code {result.returncode}")
        return False
    
    print(f"\n✅ {script_name} completed successfully")
    return True

def push_to_neon(merged_data_file):
    """
    Push merged data to Neon Postgres database
    
    Args:
        merged_data_file: Path to CSV file with merged data
    
    Returns:
        bool: True if push succeeded, False otherwise
    
    Database: nse_nfo_dataset table with all option data and Greeks
    """
    print(f"\n{'='*60}")
    print(f"📤 PUSHING TO NEON POSTGRES")
    print(f"{'='*60}")
    
    try:
        # Load merged data
        print(f"\n📂 Loading data from: {merged_data_file}")
        df = pd.read_csv(merged_data_file)
        print(f"   ✓ Loaded {len(df)} records")
        print(f"   ✓ Columns: {', '.join(df.columns.tolist())}")
        
        # Define column mapping (CSV -> Database)
        required_cols = {
            'date': 'date',
            'trading_symbol': 'symbol',
            'instrument_token': 'instrument_token',
            'ltp': 'ltp',
            'volume': 'volume',
            '52_week_high': '52_week_high_underlying_price',
            'strike': 'strike',
            'option_type': 'option_type',
            'current_price': 'underlying_price',
            'expiry_date': 'expiry_date',
            'days_to_expiry': 'days_to_expiry',
            'delta': 'delta',
            'gamma': 'gamma',
            'vega': 'vega',
            'theta': 'theta',
            'implied_volatility': 'implied_volatility',
            'lot_size': 'lot_size'
        }
        
        # Map columns
        print("\n🔄 Mapping columns...")
        df_mapped = pd.DataFrame()
        for old_col, new_col in required_cols.items():
            if old_col in df.columns:
                df_mapped[new_col] = df[old_col]
                print(f"   ✓ {old_col:25s} -> {new_col}")
            else:
                df_mapped[new_col] = None
                print(f"   ⚠ {old_col:25s} -> {new_col} (missing, set to NULL)")
        
        # Convert date columns
        print("\n📅 Converting date formats...")
        df_mapped['date'] = pd.to_datetime(df_mapped['date']).dt.date
        df_mapped['expiry_date'] = pd.to_datetime(df_mapped['expiry_date']).dt.date
        print("   ✓ Date conversion complete")
        
        # Connect to database
        print("\n🔌 Connecting to Neon Postgres...")
        conn = psycopg2.connect(DB_CONNECTION_STRING)
        cursor = conn.cursor()
        print("   ✓ Connected successfully")
        
        # Prepare INSERT query with UPSERT logic
        cols = list(df_mapped.columns)
        insert_query = f"""
            INSERT INTO public.nse_nfo_dataset ({', '.join(cols)})
            VALUES %s
            ON CONFLICT (date, symbol) DO UPDATE SET
                instrument_token = EXCLUDED.instrument_token,
                ltp = EXCLUDED.ltp,
                volume = EXCLUDED.volume,
                "52_week_high_underlying_price" = EXCLUDED."52_week_high_underlying_price",
                strike = EXCLUDED.strike,
                option_type = EXCLUDED.option_type,
                underlying_price = EXCLUDED.underlying_price,
                expiry_date = EXCLUDED.expiry_date,
                days_to_expiry = EXCLUDED.days_to_expiry,
                delta = EXCLUDED.delta,
                gamma = EXCLUDED.gamma,
                vega = EXCLUDED.vega,
                theta = EXCLUDED.theta,
                implied_volatility = EXCLUDED.implied_volatility,
                lot_size = EXCLUDED.lot_size
        """
        
        # Execute batch insert
        print(f"\n📊 Inserting {len(df_mapped)} records...")
        records = df_mapped.values.tolist()
        execute_values(cursor, insert_query, records)
        
        # Commit transaction
        conn.commit()
        print("   ✓ Transaction committed")
        
        # Close connections
        cursor.close()
        conn.close()
        print("   ✓ Database connection closed")
        
        print("\n" + "="*60)
        print("✅ DATABASE PUSH COMPLETED")
        print("="*60)
        print(f"📊 Records pushed: {len(records)}")
        print(f"🗄️ Table: public.nse_nfo_dataset")
        print("="*60)
        
        return True
        
    except Exception as e:
        print(f"\n❌ Database Error: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """
    Main execution flow - orchestrates the complete data pipeline
    
    Steps:
    1. Get user input for date ranges and expiry
    2. Fetch NSE historical data
    3. Fetch NFO options data
    4. Merge data and calculate Greeks
    5. Optionally push to database
    """
    print("\n" + "🚀 "*30)
    print("DATA FETCHER & DATABASE UPLOADER")
    print("🚀 "*30)
    
    # ==================== GET USER INPUT ====================
    print("\n📋 Please provide the following information:")
    print("="*60)
    
    from_date_input = input("\n➤ Enter FROM date (YYYY-MM-DD) or days back (e.g., 15): ").strip()
    to_date_input = input("➤ Enter TO date (YYYY-MM-DD): ").strip()
    target_expiry = input("➤ Enter target expiry date (YYYY-MM-DD): ").strip()
    
    # Validate inputs
    if not from_date_input or not to_date_input or not target_expiry:
        print("\n❌ Error: All dates are required!")
        return
    
    # Parse dates
    try:
        if from_date_input.isdigit():
            # User provided days back
            days_back = int(from_date_input)
            to_date = datetime.now()
            from_date = to_date - timedelta(days=days_back)
            print(f"\n✓ Calculated FROM date: {from_date.strftime('%Y-%m-%d')} ({days_back} days back)")
        else:
            # User provided explicit dates
            from_date = datetime.strptime(from_date_input, "%Y-%m-%d")
            to_date = datetime.strptime(to_date_input, "%Y-%m-%d")
        
        # Validate expiry date format
        datetime.strptime(target_expiry, "%Y-%m-%d")
    except ValueError as e:
        print(f"\n❌ Error: Invalid date format - {e}")
        print("   Use format: YYYY-MM-DD (e.g., 2025-11-15)")
        return
    
    # Display confirmation
    print("\n" + "="*60)
    print("📅 PIPELINE CONFIGURATION")
    print("="*60)
    print(f"  FROM Date: {from_date.date()}")
    print(f"  TO Date: {to_date.date()}")
    print(f"  Target Expiry: {target_expiry}")
    print(f"  Duration: {(to_date - from_date).days} days")
    print("="*60)
    
    proceed = input("\n➤ Proceed with data fetch? (y/n): ").strip().lower()
    if proceed != 'y':
        print("\n⏹ Operation cancelled by user.")
        return
    
    # Format dates for scripts
    from_date_str = from_date.strftime("%Y-%m-%d")
    to_date_str = to_date.strftime("%Y-%m-%d")
    
    # ==================== STEP 1: NSE DATA ====================
    print("\n" + "="*60)
    print("STEP 1/3: FETCHING NSE HISTORICAL DATA")
    print("="*60)
    if not run_script("nse_hist.py", from_date_str, to_date_str):
        print("\n❌ Failed at NSE fetch. Stopping pipeline.")
        return
    
    # ==================== STEP 2: NFO DATA ====================
    print("\n" + "="*60)
    print("STEP 2/3: FETCHING NFO OPTIONS DATA")
    print("="*60)
    if not run_script("nfo_hist.py", from_date_str, to_date_str, target_expiry):
        print("\n❌ Failed at NFO fetch. Stopping pipeline.")
        return
    
    # ==================== STEP 3: MERGE ====================
    print("\n" + "="*60)
    print("STEP 3/3: MERGING NSE & NFO DATA")
    print("="*60)
    if not run_script("merge_nse_nfo.py"):
        print("\n❌ Failed at merge step. Stopping pipeline.")
        return
    
    # ==================== OPTIONAL: DATABASE PUSH ====================
    push_db = input("\n➤ Push merged data to Neon Postgres? (y/n): ").strip().lower()
    if push_db == 'y':
        if not push_to_neon("nfo_historical_merged.csv"):
            print("\n❌ Failed to push to database.")
            return
    else:
        print("\n⏭ Skipped database push.")
    
    # ==================== COMPLETION ====================
    print("\n" + "🎉 "*30)
    print("ALL STEPS COMPLETED SUCCESSFULLY")
    print("🎉 "*30)
    print("\n📁 Output Files Generated:")
    print("   • nse_historical_data.csv")
    print("   • nfo_historical_data_15days.csv")
    print("   • nse_historical_merged.csv")
    print("   • nfo_historical_merged.csv")
    if push_db == 'y':
        print("\n🗄️ Data pushed to Neon Postgres database")
    print("\n" + "="*60)

if __name__ == "__main__":
    main()
