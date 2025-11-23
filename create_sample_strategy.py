"""
Script to create a sample strategy_data.xlsx file for the Trading Portfolio Management System
Run this script to generate sample trading strategies based on your Daily_data.csv
"""

import pandas as pd
import random
from datetime import datetime, timedelta

def create_sample_strategy_data():
    """Create a sample strategy_data.xlsx with realistic trading strategies"""
    
    # Read a few symbols from Daily_data.csv
    try:
        daily_data = pd.read_csv('Daily_data.csv')
        print(f"Loaded {len(daily_data)} rows from Daily_data.csv")
        
        # Get unique symbols (limit to first 20 for sample)
        symbols = daily_data['trading_symbol'].unique()[:20]
        print(f"Found {len(symbols)} unique symbols")
        
        strategies = []
        
        for idx, symbol in enumerate(symbols, start=1):
            # Get data for this symbol
            symbol_data = daily_data[daily_data['trading_symbol'] == symbol]
            
            if len(symbol_data) == 0:
                continue
                
            # Get the first row for this symbol
            first_row = symbol_data.iloc[0]
            
            entry_price = float(first_row['ltp'])
            base_symbol = str(first_row.get('base_symbol', symbol.split('25')[0]))
            option_type = str(first_row.get('option_type', 'c'))
            strike = first_row.get('strike', 0)
            expiry_date = first_row.get('expiry_date', '2025-11-27')
            entry_date = first_row['date']
            lot_size = int(first_row.get('lot_size', 1))
            
            # Calculate target and stop loss
            target_price = entry_price * random.uniform(1.3, 1.8)  # 30-80% profit target
            stop_loss = entry_price * random.uniform(0.6, 0.85)    # 15-40% stop loss
            
            # Random quantity (in multiples of lot size)
            quantity = lot_size * random.randint(1, 5)
            
            # Randomly decide if trade should be active
            should_trade = random.choice([1, 1, 1, 0])  # 75% active, 25% inactive
            
            # Strategy names
            strategy_names = [
                'Bull Call Spread',
                'Bear Put Spread',
                'Iron Condor',
                'Straddle',
                'Strangle',
                'Covered Call',
                'Protective Put',
                'Butterfly Spread',
                'Calendar Spread',
                'Directional Trade'
            ]
            
            strategy = {
                'id': idx,
                'trading_symbol': symbol,
                'base_symbol': base_symbol,
                'entry_price': round(entry_price, 2),
                'target_price': round(target_price, 2),
                'stop_loss': round(stop_loss, 2),
                'quantity': quantity,
                'should_trade': should_trade,
                'entry_date': entry_date,
                'expiry_date': expiry_date,
                'option_type': option_type,
                'strike': strike,
                'strategy_name': random.choice(strategy_names)
            }
            
            strategies.append(strategy)
            
        # Create DataFrame
        df = pd.DataFrame(strategies)
        
        # Save to Excel
        df.to_excel('strategy_data.xlsx', index=False, engine='openpyxl')
        print(f"\n✅ Successfully created strategy_data.xlsx with {len(strategies)} trades!")
        print(f"   - Active trades: {len(df[df['should_trade'] == 1])}")
        print(f"   - Inactive trades: {len(df[df['should_trade'] == 0])}")
        
        # Display first few rows
        print("\nFirst 5 trades:")
        print(df.head().to_string())
        
        return df
        
    except FileNotFoundError:
        print("❌ Error: Daily_data.csv not found!")
        print("Please ensure Daily_data.csv exists in the same directory.")
        return None
    except Exception as e:
        print(f"❌ Error creating strategy data: {e}")
        return None

if __name__ == "__main__":
    print("=" * 60)
    print("Creating Sample Strategy Data for Trading Portfolio System")
    print("=" * 60)
    print()
    
    # Check if pandas and openpyxl are installed
    try:
        import openpyxl
    except ImportError:
        print("⚠️  Installing required package: openpyxl")
        import subprocess
        subprocess.check_call(['pip', 'install', 'openpyxl'])
        import openpyxl
    
    create_sample_strategy_data()
    
    print("\nYou can now:")
    print("1. Start the backend: cd backend && npm install && npm start")
    print("2. Start the frontend: cd frontend && npm install && npm start")
    print("3. View your portfolio at http://localhost:3000")
