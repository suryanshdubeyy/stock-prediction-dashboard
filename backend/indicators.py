import pandas as pd
import numpy as np

def compute_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """
    Computes technical indicators for stock data: SMA20, SMA50, EMA, RSI, MACD.
    Assumes df contains a 'Close' column.
    """
    df = df.copy()
    
   
    df["SMA20"] = df["Close"].rolling(window=20).mean()
    df["SMA50"] = df["Close"].rolling(window=50).mean()
    
    
    df["EMA"] = df["Close"].ewm(span=20, adjust=False).mean()
    
   
    delta = df["Close"].diff()
    gain = delta.clip(lower=0)
    loss = -delta.clip(upper=0)
    
    
    avg_gain = gain.ewm(alpha=1/14, adjust=False).mean()
    avg_loss = loss.ewm(alpha=1/14, adjust=False).mean()
    
    
    rs = np.where(avg_loss == 0, np.nan, avg_gain / avg_loss)
    rsi = 100 - (100 / (1 + rs))
    
    df["RSI"] = pd.Series(rsi, index=df.index).fillna(50)
    
    ema12 = df["Close"].ewm(span=12, adjust=False).mean()
    ema26 = df["Close"].ewm(span=26, adjust=False).mean()
    df["MACD_line"] = ema12 - ema26
    df["MACD_signal"] = df["MACD_line"].ewm(span=9, adjust=False).mean()
    df["MACD_hist"] = df["MACD_line"] - df["MACD_signal"]
    
    # Bollinger Bands
    std20 = df["Close"].rolling(window=20).std()
    df["BB_upper"] = df["SMA20"] + (std20 * 2)
    df["BB_lower"] = df["SMA20"] - (std20 * 2)
    
    # VWAP (20-day rolling)
    typical_price = (df["High"] + df["Low"] + df["Close"]) / 3
    df["VWAP"] = (typical_price * df["Volume"]).rolling(window=20).sum() / df["Volume"].rolling(window=20).sum()
    
    df["SMA20"] = df["SMA20"].bfill()
    df["SMA50"] = df["SMA50"].bfill()
    df["RSI"] = df["RSI"].bfill()
    df["MACD_line"] = df["MACD_line"].bfill()
    df["MACD_signal"] = df["MACD_signal"].bfill()
    df["MACD_hist"] = df["MACD_hist"].bfill()
    df["EMA"] = df["EMA"].bfill()
    df["BB_upper"] = df["BB_upper"].bfill()
    df["BB_lower"] = df["BB_lower"].bfill()
    df["VWAP"] = df["VWAP"].bfill()
    
    return df
