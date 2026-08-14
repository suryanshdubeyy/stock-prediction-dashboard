import yfinance as yfinance
import pandas as pd
from datetime import datetime
from database import get_cached_stock_data, save_cached_stock_data
from indicators import compute_indicators

def fetch_stock_data(ticker: str, start_date: str, end_date: str) -> pd.DataFrame:
    """
    Fetches historical stock data from yfinance for the given ticker and date range.
    Uses SQLite database to cache results. Computes technical indicators before returning.
    """
    ticker = ticker.strip().upper()
    
    
    cached_df = get_cached_stock_data(ticker, start_date, end_date)
    if cached_df is not None and not cached_df.empty:
        print(f"[{ticker}] Cache hit for stock data.")
        return cached_df
    
    print(f"[{ticker}] Cache miss. Fetching from yfinance from {start_date} to {end_date}...")
    
    
    try:
        
        ticker_obj = yfinance.Ticker(ticker)
        df = ticker_obj.history(start=start_date, end=end_date, interval="1d")
        
        if df.empty:
           
            df = yfinance.download(ticker, start=start_date, end=end_date, progress=False)
            
        if df.empty:
            raise ValueError(f"No stock data found for ticker '{ticker}' in date range {start_date} to {end_date}.")
            
    except Exception as e:
        raise ValueError(f"Failed to fetch stock data for ticker '{ticker}': {str(e)}")
    
    
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)
        
    required_cols = ["Open", "High", "Low", "Close", "Volume"]
    for col in required_cols:
        if col not in df.columns:
            
            found = False
            for c in df.columns:
                if c.lower() == col.lower():
                    df[col] = df[c]
                    found = True
                    break
            if not found:
                raise ValueError(f"Required column '{col}' is missing from stock data.")
                
    df = df[required_cols]
    
    
    df.index = pd.to_datetime(df.index)
    df.index.name = "Date"
    
    
    df = df[~df.index.duplicated(keep='first')]
    
    
    df = df.sort_index()
    
    
    df_with_indicators = compute_indicators(df)
    
    
    save_cached_stock_data(ticker, start_date, end_date, df_with_indicators)
    
    return df_with_indicators

def fetch_company_info(ticker: str) -> dict:
    """
    Fetches fundamental company data from yfinance.
    """
    try:
        info = yfinance.Ticker(ticker).info
        return {
            "market_cap": info.get("marketCap"),
            "pe_ratio": info.get("trailingPE"),
            "fifty_two_week_high": info.get("fiftyTwoWeekHigh"),
            "fifty_two_week_low": info.get("fiftyTwoWeekLow"),
            "long_name": info.get("longName"),
            "sector": info.get("sector")
        }
    except Exception as e:
        print(f"Failed to fetch company info for {ticker}: {e}")
        return {}

