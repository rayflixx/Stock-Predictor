"""
Technical indicator calculation service.
Computes MA20, MA50, RSI, MACD, and Volatility.
"""
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, Optional, List
from sqlalchemy.orm import Session
from models.schemas import StockPrice, TechnicalIndicator


def calculate_indicators(db: Session, symbol: str) -> Dict:
    """Calculate latest technical indicators from stock prices."""
    prices = (
        db.query(StockPrice)
        .filter(StockPrice.symbol == symbol)
        .order_by(StockPrice.datetime_val.asc())
        .all()
    )

    if len(prices) < 50:
        return {
            "symbol": symbol,
            "ma20": None,
            "ma50": None,
            "rsi": None,
            "macd": None,
            "volatility": None,
            "message": "Not enough data for indicators (need at least 50 data points)",
        }

    closes = pd.Series([p.close for p in prices])

    # Moving Averages
    ma20 = float(closes.rolling(window=20).mean().iloc[-1])
    ma50 = float(closes.rolling(window=50).mean().iloc[-1])

    # RSI (14-period)
    delta = closes.diff()
    gain = delta.where(delta > 0, 0).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    rsi_series = 100 - (100 / (1 + rs))
    rsi = float(rsi_series.iloc[-1])

    # MACD
    ema12 = closes.ewm(span=12, adjust=False).mean()
    ema26 = closes.ewm(span=26, adjust=False).mean()
    macd_val = float((ema12 - ema26).iloc[-1])

    # Volatility (20-day rolling standard deviation)
    volatility = float(closes.rolling(window=20).std().iloc[-1])

    result = {
        "symbol": symbol,
        "datetime": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S"),
        "ma20": round(ma20, 4),
        "ma50": round(ma50, 4),
        "rsi": round(rsi, 2),
        "macd": round(macd_val, 4),
        "volatility": round(volatility, 4),
        "current_price": float(closes.iloc[-1]),
    }

    # Store in database
    indicator = TechnicalIndicator(
        symbol=symbol,
        datetime_val=datetime.utcnow(),
        ma20=result["ma20"],
        ma50=result["ma50"],
        rsi=result["rsi"],
        macd=result["macd"],
        volatility=result["volatility"],
    )
    db.add(indicator)
    db.commit()

    return result


def get_latest_indicators(db: Session, symbol: str) -> Optional[Dict]:
    """Get the most recent indicators from the database."""
    indicator = (
        db.query(TechnicalIndicator)
        .filter(TechnicalIndicator.symbol == symbol)
        .order_by(TechnicalIndicator.datetime_val.desc())
        .first()
    )

    if not indicator:
        return calculate_indicators(db, symbol)

    return {
        "symbol": symbol,
        "datetime": indicator.datetime_val.strftime("%Y-%m-%d %H:%M:%S"),
        "ma20": indicator.ma20,
        "ma50": indicator.ma50,
        "rsi": indicator.rsi,
        "macd": indicator.macd,
        "volatility": indicator.volatility,
    }


def get_indicator_history(db: Session, symbol: str, days: int = 90) -> List[Dict]:
    """Get historical indicator data."""
    cutoff = datetime.utcnow() - timedelta(days=days)
    indicators = (
        db.query(TechnicalIndicator)
        .filter(
            TechnicalIndicator.symbol == symbol,
            TechnicalIndicator.datetime_val >= cutoff,
        )
        .order_by(TechnicalIndicator.datetime_val.asc())
        .all()
    )

    return [
        {
            "datetime": i.datetime_val.strftime("%Y-%m-%d"),
            "ma20": i.ma20,
            "ma50": i.ma50,
            "rsi": i.rsi,
            "macd": i.macd,
            "volatility": i.volatility,
        }
        for i in indicators
    ]
