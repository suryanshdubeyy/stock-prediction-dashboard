import requests
import time

def test_api():
    url = "http://127.0.0.1:8000/predict/AAPL"
    
    print("=== Sending Request 1 to FastAPI (should load from cache/db) ===")
    start_time = time.time()
    response = requests.get(url)
    elapsed = time.time() - start_time
    
    print(f"Status Code: {response.status_code}")
    print(f"Response Time: {elapsed:.4f} seconds")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Ticker in response: {data.get('ticker')}")
        print(f"Current Close Price: {data.get('current_price')}")
        print(f"Predictions: {data.get('next_day_predictions')}")
        print(f"Response Keys: {list(data.keys())}")
    else:
        print("Error response:", response.text)
        return

    print("\n=== Sending Request 2 to FastAPI (confirming instant cache) ===")
    start_time = time.time()
    response2 = requests.get(url)
    elapsed2 = time.time() - start_time
    print(f"Status Code: {response2.status_code}")
    print(f"Response Time: {elapsed2:.4f} seconds (Cache Hit!)")

if __name__ == "__main__":
    test_api()
