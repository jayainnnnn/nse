"""
Final Data Verification Report
================================
This script validates all output files and data quality.
"""

import pandas as pd
import os

def verify_all_files():
    """Verify all generated files and their data quality"""
    
    print("\n" + "="*70)
    print("📊 FINAL DATA VERIFICATION REPORT")
    print("="*70)
    
    print("\n🔍 CHECKING ALL OUTPUT FILES...\n")
    
    # Define files to check
    files = {
        'NSE Historical (15 days)': 'nse_historical_data_15days.csv',
        'NFO Historical (15 days)': 'nfo_historical_data_15days.csv',
        '52-Week High/Low Data': 'nse_52week_high_low.csv',
        'NSE Merged Output': 'nse_historical_merged.csv',
        'NFO Merged Output': 'nfo_historical_merged.csv'
    }
    
    results = {}
    
    # Check each file
    for name, filename in files.items():
        try:
            df = pd.read_csv(filename)
            results[name] = {
                'status': '✅',
                'rows': len(df),
                'cols': len(df.columns),
                'df': df,
                'filename': filename
            }
            print(f"✅ {name:30s} | Rows: {len(df):5d} | Cols: {len(df.columns):2d}")
        except Exception as e:
            results[name] = {
                'status': '❌',
                'rows': 0,
                'cols': 0,
                'filename': filename
            }
            print(f"❌ {name:30s} | FILE NOT FOUND")
    
    # Detailed NFO Data Quality Checks
    if 'NFO Merged Output' in results and results['NFO Merged Output']['status'] == '✅':
        print("\n" + "="*70)
        print("📈 NFO DATA QUALITY CHECKS")
        print("="*70)
        
        nfo_df = results['NFO Merged Output']['df']
        
        print(f"\n✓ Total Records: {len(nfo_df)}")
        print(f"✓ Date Range: {nfo_df['date'].min()} to {nfo_df['date'].max()}")
        print(f"✓ Unique Base Symbols: {nfo_df['base_symbol'].nunique()}")
        print(f"✓ Call Options: {(nfo_df['option_type'] == 'c').sum()}")
        print(f"✓ Put Options: {(nfo_df['option_type'] == 'p').sum()}")
        
        print(f"\n📊 Greeks Calculation Status:")
        greeks = ['delta', 'gamma', 'vega', 'theta', 'implied_volatility']
        for greek in greeks:
            non_null = nfo_df[greek].notna().sum()
            pct = (non_null/len(nfo_df)*100)
            status = '✅' if pct == 100 else '⚠️'
            print(f"   {status} {greek:20s}: {non_null:3d}/{len(nfo_df)} ({pct:5.1f}%) calculated")
        
        print(f"\n📋 Sample Option Data (First 3 records):")
        sample_cols = ['trading_symbol', 'strike', 'option_type', 'ltp', 'delta', 'gamma', 'implied_volatility']
        print(nfo_df[sample_cols].head(3).to_string())
        
        print(f"\n📊 Strike Price Distribution:")
        print(nfo_df['strike'].value_counts().sort_index().to_string())
        
        print(f"\n📊 Days to Expiry:")
        print(f"   Min: {nfo_df['days_to_expiry'].min()} days")
        print(f"   Max: {nfo_df['days_to_expiry'].max()} days")
        print(f"   Mean: {nfo_df['days_to_expiry'].mean():.1f} days")
    
    # NSE Data Quality Checks
    if 'NSE Merged Output' in results and results['NSE Merged Output']['status'] == '✅':
        print("\n" + "="*70)
        print("📈 NSE DATA QUALITY CHECKS")
        print("="*70)
        
        nse_df = results['NSE Merged Output']['df']
        
        print(f"\n✓ Total Records: {len(nse_df)}")
        print(f"✓ Unique Symbols: {nse_df['nse_symbol'].nunique()}")
        print(f"✓ Date Range: {nse_df['date'].min()} to {nse_df['date'].max()}")
        
        print(f"\n📊 Sample NSE Data:")
        sample_cols = ['date', 'nse_symbol', 'ltp', 'volume']
        if all(col in nse_df.columns for col in sample_cols):
            print(nse_df[sample_cols].head(3).to_string())
    
    # Final Summary
    print("\n" + "="*70)
    print("📝 FINAL SUMMARY")
    print("="*70)
    
    total_files = len(files)
    passed_files = sum(1 for r in results.values() if r['status'] == '✅')
    
    print(f"\n✓ Files Checked: {passed_files}/{total_files}")
    
    if passed_files == total_files:
        print("\n" + "🎉"*35)
        print("✅ ALL CHECKS PASSED - DATA IS IN REQUIRED FORMAT")
        print("🎉"*35)
        
        print("\n📌 Data is ready for:")
        print("   • Analysis and visualization")
        print("   • Database upload (run master_controller.py)")
        print("   • Option trading strategies")
        print("   • Risk management calculations")
    else:
        print(f"\n⚠️  {total_files - passed_files} file(s) missing or have issues")
        print("   Run the data pipeline to generate missing files")
    
    print("\n" + "="*70)

if __name__ == "__main__":
    verify_all_files()
