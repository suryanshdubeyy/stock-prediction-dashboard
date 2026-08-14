import sys
import os

# Add project root directory to path to resolve absolute imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import init_db
from backend.data_fetcher import fetch_stock_data
from backend.models import train_predict_models

def main():
    print("=== Testing Backend Prediction Pipeline ===")
    print("1. Initializing SQLite Database...")
    init_db()
    
    ticker = "AAPL"
    start_date = "2024-01-01"
    end_date = "2025-01-01"
    
    print(f"2. Fetching Stock Data for {ticker} from {start_date} to {end_date}...")
    try:
        df = fetch_stock_data(ticker, start_date, end_date)
        print(f"Success! Data Shape: {df.shape}")
        print("Columns Available:", list(df.columns))
        
        # Verify columns are correct
        expected_cols = ["SMA20", "SMA50", "EMA", "RSI", "MACD_line", "MACD_signal", "MACD_hist"]
        for col in expected_cols:
            if col not in df.columns:
                print(f"ERROR: Expected indicator '{col}' is missing!")
                return
        print("Indicators verification: PASSED")
        
        print("3. Running LSTM and ARIMA Model Pipelines...")
        results = train_predict_models(df)
        print("Success! Model outputs generated.")
        
        print("\n=== Validation Summary ===")
        print(f"Ticker: {ticker}")
        print(f"Current Price: {results['current_price']:.2f}")
        print(f"LSTM Prediction: {results['next_day_predictions']['lstm']:.2f}")
        print(f"ARIMA Prediction: {results['next_day_predictions']['arima']:.2f}")
        print(f"LSTM Metrics: RMSE={results['metrics']['lstm']['rmse']:.4f}, MAE={results['metrics']['lstm']['mae']:.4f}, Time={results['metrics']['lstm']['training_time']:.2f}s")
        print(f"ARIMA Metrics: RMSE={results['metrics']['arima']['rmse']:.4f}, MAE={results['metrics']['arima']['mae']:.4f}, Time={results['metrics']['arima']['training_time']:.2f}s")
        print("Test Suite: SUCCESS")
        
    except Exception as e:
        print("Test Suite: FAILED")
        print("Error Description:", e)
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
