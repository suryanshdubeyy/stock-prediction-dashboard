import sqlite3
import json
import pandas as pd
from datetime import datetime, timedelta
import os

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cache.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS stock_data_cache (
            ticker TEXT,
            start_date TEXT,
            end_date TEXT,
            data TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (ticker, start_date, end_date)
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS prediction_cache (
            ticker TEXT,
            start_date TEXT,
            end_date TEXT,
            response_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (ticker, start_date, end_date)
        )
    """)
    conn.commit()
    conn.close()

def is_cache_valid(created_at_str, max_age_hours=24):
    try:
        created_at = datetime.strptime(created_at_str, "%Y-%m-%d %H:%M:%S")
    except ValueError:
    
        try:
            created_at = datetime.strptime(created_at_str.split(".")[0], "%Y-%m-%d %H:%M:%S")
        except ValueError:
            return False
    return datetime.utcnow() - created_at < timedelta(hours=max_age_hours)

def get_cached_stock_data(ticker: str, start_date: str, end_date: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT data, created_at FROM stock_data_cache WHERE ticker = ? AND start_date = ? AND end_date = ?",
        (ticker.upper(), start_date, end_date)
    )
    row = cursor.fetchone()
    conn.close()
    
    if row and is_cache_valid(row["created_at"]):
        
        data_dict = json.loads(row["data"])
        df = pd.DataFrame(data_dict)
        if not df.empty and "Date" in df.columns:
            df["Date"] = pd.to_datetime(df["Date"])
            df.set_index("Date", inplace=True)
        return df
    return None

def save_cached_stock_data(ticker: str, start_date: str, end_date: str, df: pd.DataFrame):
    if df.empty:
        return
    conn = get_db_connection()
    cursor = conn.cursor()
    
   
    df_reset = df.reset_index()
    
    if "Date" in df_reset.columns:
        df_reset["Date"] = df_reset["Date"].dt.strftime("%Y-%m-%d")
    data_json = json.dumps(df_reset.to_dict(orient="records"))
    
    cursor.execute(
        """
        INSERT OR REPLACE INTO stock_data_cache (ticker, start_date, end_date, data, created_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        """,
        (ticker.upper(), start_date, end_date, data_json)
    )
    conn.commit()
    conn.close()

def get_cached_prediction(ticker: str, start_date: str, end_date: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT response_json, created_at FROM prediction_cache WHERE ticker = ? AND start_date = ? AND end_date = ?",
        (ticker.upper(), start_date, end_date)
    )
    row = cursor.fetchone()
    conn.close()
    
    if row and is_cache_valid(row["created_at"]):
        return json.loads(row["response_json"])
    return None

def save_cached_prediction(ticker: str, start_date: str, end_date: str, response_dict: dict):
    conn = get_db_connection()
    cursor = conn.cursor()
    response_json = json.dumps(response_dict)
    cursor.execute(
        """
        INSERT OR REPLACE INTO prediction_cache (ticker, start_date, end_date, response_json, created_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        """,
        (ticker.upper(), start_date, end_date, response_json)
    )
    conn.commit()
    conn.close()
