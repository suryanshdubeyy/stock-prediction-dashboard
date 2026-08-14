import numpy as np
import pandas as pd
import time
from sklearn.preprocessing import MinMaxScaler
from statsmodels.tsa.arima.model import ARIMA

# Silence TensorFlow verbose logging
import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout

def train_predict_models(df: pd.DataFrame):
    """
    Trains an LSTM and ARIMA model on the historical stock DataFrame.
    Returns prediction results, test set metrics, actual prices, and training times.
    """
    if len(df) < 80:
        raise ValueError("Insufficient data. Please select a larger date range (at least 80 trading days).")

    # Features list
    features = ["Close", "SMA20", "SMA50", "EMA", "RSI", "MACD_line", "MACD_signal", "MACD_hist", "BB_upper", "BB_lower", "VWAP", "Volume"]
    
    # ------------------
    # 1. Data Preparation
    # ------------------
    df_clean = df[features].dropna()
    if len(df_clean) < 70:
        # Fallback if dropna removes too much
        df_clean = df[features].fillna(method="bfill").fillna(method="ffill")
        
    feature_data = df_clean.values
    close_data = df_clean["Close"].values.reshape(-1, 1)
    dates = df_clean.index.strftime("%Y-%m-%d").tolist()

    # Scale features (X) and target Close (y)
    scaler_x = MinMaxScaler()
    scaled_features = scaler_x.fit_transform(feature_data)
    
    scaler_y = MinMaxScaler()
    scaled_target = scaler_y.fit_transform(close_data)

    window_size = 60
    X = []
    y = []
    
    for i in range(window_size, len(scaled_features)):
        X.append(scaled_features[i - window_size:i])
        y.append(scaled_target[i])
        
    X = np.array(X)
    y = np.array(y)

    # 80/20 train/test split
    split = int(len(X) * 0.8)
    X_train, X_test = X[:split], X[split:]
    y_train, y_test = y[:split], y[split:]
    
    # Test dates align with the targets in y_test
    test_dates = dates[window_size + split:]
    test_actuals = close_data[window_size + split:].flatten()

    # ------------------
    # 2. LSTM Model
    # ------------------
    t_start = time.time()
    
    # Clear session to prevent memory build-up across requests
    tf.keras.backend.clear_session()
    
    lstm_model = Sequential([
        LSTM(64, return_sequences=True, input_shape=(window_size, len(features))),
        Dropout(0.2),
        LSTM(32, return_sequences=False),
        Dropout(0.2),
        Dense(1)
    ])
    
    lstm_model.compile(optimizer="adam", loss="mean_squared_error")
    # Low epochs for fast execution in web application dashboard context
    lstm_model.fit(X_train, y_train, epochs=8, batch_size=32, verbose=0)
    
    training_time_lstm = time.time() - t_start

    # Evaluate LSTM on test set
    lstm_preds_scaled = lstm_model.predict(X_test, verbose=0)
    lstm_preds = scaler_y.inverse_transform(lstm_preds_scaled).flatten()
    
    # Calculate LSTM metrics
    lstm_rmse = float(np.sqrt(np.mean((test_actuals - lstm_preds) ** 2)))
    lstm_mae = float(np.mean(np.abs(test_actuals - lstm_preds)))

    # LSTM Next-Day Prediction
    last_window = scaled_features[-window_size:]
    last_window = np.expand_dims(last_window, axis=0) # Shape: (1, 60, num_features)
    next_day_lstm_scaled = lstm_model.predict(last_window, verbose=0)
    next_day_lstm = float(scaler_y.inverse_transform(next_day_lstm_scaled)[0, 0])

    # ------------------
    # 3. ARIMA Model
    # ------------------
    t_start = time.time()
    
    train_series = close_data[:window_size + split].flatten()
    test_series = close_data[window_size + split:].flatten()
    
    # Default ARIMA order (p, d, q)
    arima_order = (5, 1, 0)
    arima_preds = []
    
    try:
        # Fit ARIMA on train set
        arima_model = ARIMA(train_series, order=arima_order)
        arima_res = arima_model.fit()
        
        # Fast 1-step ahead prediction on test set using extend
        extended_res = arima_res.extend(test_series)
        # Fitted values of the extended model on the test portion
        # fittedvalues of extended model contains predictions for train + test
        arima_preds = extended_res.fittedvalues[-len(test_series):]
    except Exception as e:
        print(f"ARIMA training/extend failed: {e}. Falling back to shift prediction.")
        # Fallback to naive prediction: yesterday's close price
        arima_preds = np.roll(test_series, 1)
        arima_preds[0] = train_series[-1]

    training_time_arima = time.time() - t_start

    # Calculate ARIMA metrics
    arima_rmse = float(np.sqrt(np.mean((test_actuals - arima_preds) ** 2)))
    arima_mae = float(np.mean(np.abs(test_actuals - arima_preds)))

    # ARIMA Next-Day Prediction
    try:
        full_series = close_data.flatten()
        full_model = ARIMA(full_series, order=arima_order)
        full_res = full_model.fit()
        next_day_arima = float(full_res.forecast(steps=1)[0])
    except Exception as e:
        print(f"ARIMA next-day prediction failed: {e}. Falling back to last close.")
        next_day_arima = float(close_data[-1, 0])

    # ------------------
    # 4. Prepare Results for Charting
    # ------------------
    # Return last 60 days of actual historical prices
    chart_len = min(60, len(df_clean))
    chart_dates = dates[-chart_len:]
    chart_actuals = close_data[-chart_len:].flatten().tolist()
    
    # Extract technical indicators for the same period
    indicators_last = df_clean.iloc[-chart_len:]
    indicators_dict = {
        "sma20": indicators_last["SMA20"].tolist(),
        "sma50": indicators_last["SMA50"].tolist(),
        "ema": indicators_last["EMA"].tolist(),
        "rsi": indicators_last["RSI"].tolist(),
        "macd_line": indicators_last["MACD_line"].tolist(),
        "macd_signal": indicators_last["MACD_signal"].tolist(),
        "macd_hist": indicators_last["MACD_hist"].tolist(),
        "bb_upper": indicators_last["BB_upper"].tolist(),
        "bb_lower": indicators_last["BB_lower"].tolist(),
        "vwap": indicators_last["VWAP"].tolist(),
        "volume": indicators_last["Volume"].tolist()
    }
    
    # Let's construct a response dict
    results = {
        "ticker": df.index.name or "Stock",
        "dates": chart_dates,
        "actual_prices": chart_actuals,
        "current_price": float(close_data[-1, 0]),
        "indicators": indicators_dict,
        "next_day_predictions": {
            "lstm": next_day_lstm,
            "arima": next_day_arima
        },
        "metrics": {
            "lstm": {
                "rmse": lstm_rmse,
                "mae": lstm_mae,
                "training_time": training_time_lstm
            },
            "arima": {
                "rmse": arima_rmse,
                "mae": arima_mae,
                "training_time": training_time_arima
            }
        },
        # Return test set predictions for overlay charts if the user wants to see test set fit
        "test_set": {
            "dates": test_dates[-30:],  # return last 30 test days for side-by-side plot overlay
            "actuals": test_actuals[-30:].tolist(),
            "lstm": lstm_preds[-30:].tolist(),
            "arima": arima_preds[-30:].tolist()
        }
    }
    
    return results
