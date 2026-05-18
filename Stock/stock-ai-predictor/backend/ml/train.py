"""
ML Model Training - XGBoost classifier for stock direction prediction.
"""
import os
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
from sqlalchemy.orm import Session
from models.schemas import StockPrice

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
METADATA_PATH = os.path.join(os.path.dirname(__file__), "model_meta.pkl")


def prepare_features(db: Session, symbol: str) -> tuple:
    """
    Prepare feature matrix from stock price data.

    Features: close, volume, MA20, MA50, RSI, MACD, price_change, volatility
    Target: 1 if next day close > current close, else 0
    """
    prices = (
        db.query(StockPrice)
        .filter(StockPrice.symbol == symbol)
        .order_by(StockPrice.datetime_val.asc())
        .all()
    )

    if len(prices) < 60:
        raise ValueError(f"Need at least 60 data points, got {len(prices)}")

    df = pd.DataFrame([
        {
            "datetime": p.datetime_val,
            "close": p.close,
            "open": p.open,
            "high": p.high,
            "low": p.low,
            "volume": p.volume,
        }
        for p in prices
    ])

    # Calculate features
    df["ma20"] = df["close"].rolling(window=20).mean()
    df["ma50"] = df["close"].rolling(window=50).mean()

    # RSI
    delta = df["close"].diff()
    gain = delta.where(delta > 0, 0).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df["rsi"] = 100 - (100 / (1 + rs))

    # MACD
    ema12 = df["close"].ewm(span=12, adjust=False).mean()
    ema26 = df["close"].ewm(span=26, adjust=False).mean()
    df["macd"] = ema12 - ema26

    # Price change (%)
    df["price_change"] = df["close"].pct_change() * 100

    # Volatility (20-day rolling std)
    df["volatility"] = df["close"].rolling(window=20).std()

    # Target: 1 if next day close > today close
    df["target"] = (df["close"].shift(-1) > df["close"]).astype(int)

    # Drop NaN rows
    df = df.dropna()

    feature_cols = ["close", "volume", "ma20", "ma50", "rsi", "macd", "price_change", "volatility"]
    X = df[feature_cols].values
    y = df["target"].values

    return X, y, feature_cols


def train_model(db: Session, symbol: str) -> dict:
    """Train XGBoost model and save to disk."""
    try:
        from xgboost import XGBClassifier
    except ImportError:
        from sklearn.ensemble import RandomForestClassifier as XGBClassifier

    X, y, feature_cols = prepare_features(db, symbol)

    # Split: 80% train, 20% test
    split_idx = int(len(X) * 0.8)
    X_train, X_test = X[:split_idx], X[split_idx:]
    y_train, y_test = y[:split_idx], y[split_idx:]

    # Train model
    try:
        from xgboost import XGBClassifier
        model = XGBClassifier(
            n_estimators=100,
            max_depth=5,
            learning_rate=0.1,
            use_label_encoder=False,
            eval_metric="logloss",
            random_state=42,
        )
    except ImportError:
        from sklearn.ensemble import RandomForestClassifier
        model = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)

    model.fit(X_train, y_train)

    # Evaluate
    train_acc = model.score(X_train, y_train)
    test_acc = model.score(X_test, y_test)

    # Save model
    joblib.dump(model, MODEL_PATH)
    metadata = {
        "symbol": symbol,
        "trained_at": datetime.utcnow().isoformat(),
        "train_accuracy": round(train_acc, 4),
        "test_accuracy": round(test_acc, 4),
        "feature_cols": feature_cols,
        "n_samples": len(X),
    }
    joblib.dump(metadata, METADATA_PATH)

    print(f"DONE Model trained: train_acc={train_acc:.4f}, test_acc={test_acc:.4f}")
    return metadata
