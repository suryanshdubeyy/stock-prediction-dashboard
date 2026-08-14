from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
import os

from database import init_db, get_cached_prediction, save_cached_prediction
from data_fetcher import fetch_stock_data, fetch_company_info
from models import train_predict_models

app = FastAPI(title="AI Stock Price Prediction Dashboard API")

# Configure CORS
# Allow local React development server on port 5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Database on Startup
@app.on_event("startup")
def startup_event():
    init_db()

@app.get("/")
def read_root():
    return {"message": "AI Stock Prediction Dashboard API is running."}

@app.get("/predict/{ticker}")
def predict_stock(
    ticker: str,
    start_date: str = Query(None, description="Start date in YYYY-MM-DD format"),
    end_date: str = Query(None, description="End date in YYYY-MM-DD format")
):
    # Set default dates if not provided
    # Default to 5 years ago for enough training samples
    if not end_date:
        end_date = datetime.now().strftime("%Y-%m-%d")
    if not start_date:
        start_date = (datetime.now() - timedelta(days=5 * 365)).strftime("%Y-%m-%d")

    # Validate date format
    for dt_str in [start_date, end_date]:
        try:
            datetime.strptime(dt_str, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid date format for '{dt_str}'. Use YYYY-MM-DD.")

    ticker = ticker.strip().upper()

    # 1. Check prediction cache in SQLite
    cached_prediction = get_cached_prediction(ticker, start_date, end_date)
    if cached_prediction is not None:
        print(f"[{ticker}] Cache hit for model predictions ({start_date} to {end_date}).")
        return cached_prediction

    # 2. Fetch stock data and calculate indicators (caches internally)
    try:
        df = fetch_stock_data(ticker, start_date, end_date)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error fetching stock data: {str(e)}")

    # 3. Train models and generate predictions
    try:
        prediction_results = train_predict_models(df)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        # Log stack trace for debugging if needed
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal error training models: {str(e)}")

    # Add query parameters to response dict for confirmation
    prediction_results["start_date"] = start_date
    prediction_results["end_date"] = end_date
    prediction_results["ticker"] = ticker
    prediction_results["company_info"] = fetch_company_info(ticker)

    # 4. Save prediction results to cache
    try:
        save_cached_prediction(ticker, start_date, end_date, prediction_results)
    except Exception as e:
        print(f"Failed to cache predictions to database: {e}")

    return prediction_results
