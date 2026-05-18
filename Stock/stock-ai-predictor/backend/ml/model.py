"""
ML Model - Load and predict stock direction.
"""
import os
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Optional, Dict
from sqlalchemy.orm import Session
from models.schemas import StockPrice

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
METADATA_PATH = os.path.join(os.path.dirname(__file__), "model_meta.pkl")


def is_model_available() -> bool:
    """Check if a trained model exists."""
    return os.path.exists(MODEL_PATH)


def is_model_stale(max_hours: int = 24) -> bool:
    """Check if the model needs retraining."""
    if not os.path.exists(METADATA_PATH):
        return True
    try:
        metadata = joblib.load(METADATA_PATH)
        trained_at = datetime.fromisoformat(metadata["trained_at"])
        return (datetime.utcnow() - trained_at).total_seconds() > max_hours * 3600
    except Exception:
        return True


def predict_stock(db: Session, symbol: str, timeframe: str = "short-term") -> Optional[Dict]:
    """
    Predict stock direction using the trained model.
    Auto-trains if model is missing or stale.
    """
    # Auto-train if needed
    if not is_model_available() or is_model_stale():
        try:
            from ml.train import train_model
            train_model(db, symbol)
        except Exception as e:
            print(f"WARNING: Auto-training failed: {e}")
            return None

    if not is_model_available():
        return None

    try:
        model = joblib.load(MODEL_PATH)
        metadata = joblib.load(METADATA_PATH)
    except Exception as e:
        print(f"WARNING: Model load failed: {e}")
        return None

    # Prepare current features
    features = _get_current_features(db, symbol)
    if features is None:
        return None

    # Predict
    feature_array = np.array([features])
    prediction = model.predict(feature_array)[0]

    # Get probability
    try:
        probabilities = model.predict_proba(feature_array)[0]
        confidence = float(max(probabilities))
    except Exception:
        confidence = 0.5

    direction = "Up" if prediction == 1 else "Down"
    current_price = features[0]  # close price is first feature

    # Estimate predicted price
    volatility = features[7]  # volatility is last feature
    multiplier = 1 if timeframe == "short-term" else 5
    price_change = volatility * 0.3 * multiplier * (1 if direction == "Up" else -1)
    predicted_price = round(current_price + price_change, 2)

    return {
        "symbol": symbol,
        "predicted_price": predicted_price,
        "predicted_direction": direction,
        "confidence": round(confidence, 2),
        "timeframe": timeframe,
        "current_price": current_price,
        "model_accuracy": metadata.get("test_accuracy", 0),
    }


def _get_current_features(db: Session, symbol: str) -> Optional[list]:
    """Get the latest feature vector for prediction."""
    prices = (
        db.query(StockPrice)
        .filter(StockPrice.symbol == symbol)
        .order_by(StockPrice.datetime_val.desc())
        .limit(60)
        .all()
    )

    if len(prices) < 50:
        return None

    # Reverse to chronological order
    prices = list(reversed(prices))

    df = pd.DataFrame([
        {
            "close": p.close,
            "volume": p.volume,
        }
        for p in prices
    ])

    close = df["close"]

    # Features
    ma20 = float(close.rolling(20).mean().iloc[-1])
    ma50 = float(close.rolling(50).mean().iloc[-1])

    delta = close.diff()
    gain = delta.where(delta > 0, 0).rolling(14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(14).mean()
    rs = gain / loss
    rsi = float((100 - (100 / (1 + rs))).iloc[-1])

    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    macd = float((ema12 - ema26).iloc[-1])

    price_change = float(close.pct_change().iloc[-1] * 100)
    volatility = float(close.rolling(20).std().iloc[-1])

    return [
        float(close.iloc[-1]),  # close
        float(df["volume"].iloc[-1]),  # volume
        ma20,
        ma50,
        rsi if not np.isnan(rsi) else 50.0,
        macd if not np.isnan(macd) else 0.0,
        price_change if not np.isnan(price_change) else 0.0,
        volatility if not np.isnan(volatility) else 1.0,
    ]
