"""
ML prediction service - generates stock price predictions.
"""
import os
from datetime import datetime
from typing import Dict
from sqlalchemy.orm import Session
from models.schemas import Prediction


def get_prediction(db: Session, symbol: str, timeframe: str = "short-term") -> Dict:
    """
    Generate a prediction using the ML model.
    Falls back to indicator-based prediction if model is unavailable.
    """
    from services.indicator_service import calculate_indicators

    # Get current indicators
    indicators = calculate_indicators(db, symbol)

    if indicators.get("rsi") is None:
        return {
            "symbol": symbol,
            "predicted_price": None,
            "predicted_direction": "Unknown",
            "confidence": 0,
            "timeframe": timeframe,
            "message": "Insufficient data for prediction",
        }

    # Try ML model first
    try:
        from ml.model import predict_stock
        result = predict_stock(db, symbol, timeframe)
        if result:
            # Store prediction
            _store_prediction(db, symbol, result, timeframe)
            return result
    except Exception as e:
        print(f"WARNING: ML model unavailable: {e}")

    # Fallback: indicator-based prediction
    result = _indicator_based_prediction(indicators, timeframe)

    # Store prediction
    _store_prediction(db, symbol, result, timeframe)

    return result


def _indicator_based_prediction(indicators: Dict, timeframe: str) -> Dict:
    """Simple prediction based on technical indicators."""
    symbol = indicators["symbol"]
    current_price = indicators.get("current_price", 0)
    rsi = indicators.get("rsi", 50)
    macd = indicators.get("macd", 0)
    ma20 = indicators.get("ma20", current_price)
    ma50 = indicators.get("ma50", current_price)

    # Score-based prediction
    score = 0
    confidence_factors = []

    # RSI signal
    if rsi < 30:
        score += 2
        confidence_factors.append("RSI oversold")
    elif rsi > 70:
        score -= 2
        confidence_factors.append("RSI overbought")
    elif rsi < 45:
        score += 1
    elif rsi > 55:
        score -= 1

    # MACD signal
    if macd > 0:
        score += 1
        confidence_factors.append("MACD bullish")
    else:
        score -= 1
        confidence_factors.append("MACD bearish")

    # MA crossover
    if current_price > ma20:
        score += 1
        confidence_factors.append("Price above MA20")
    else:
        score -= 1
        confidence_factors.append("Price below MA20")

    if ma20 > ma50:
        score += 1
        confidence_factors.append("MA20 above MA50 (golden)")
    else:
        score -= 1
        confidence_factors.append("MA20 below MA50 (death)")

    # Direction and confidence
    direction = "Up" if score > 0 else "Down" if score < 0 else "Neutral"
    confidence = min(abs(score) / 5.0, 0.95)  # Max 95%
    confidence = max(confidence, 0.1)  # Min 10%

    # Price prediction
    volatility = indicators.get("volatility", 2.0) or 2.0
    multiplier = 1 if timeframe == "short-term" else 5
    price_change = volatility * 0.5 * multiplier * (1 if direction == "Up" else -1)
    predicted_price = round(current_price + price_change, 2)

    return {
        "symbol": symbol,
        "predicted_price": predicted_price,
        "predicted_direction": direction,
        "confidence": round(confidence, 2),
        "timeframe": timeframe,
        "current_price": current_price,
        "factors": confidence_factors,
    }


def _store_prediction(db: Session, symbol: str, result: Dict, timeframe: str):
    """Store prediction in database."""
    try:
        pred = Prediction(
            symbol=symbol,
            datetime_val=datetime.utcnow(),
            predicted_price=result.get("predicted_price"),
            predicted_direction=result.get("predicted_direction", "Unknown"),
            confidence=result.get("confidence", 0),
            timeframe=timeframe,
        )
        db.add(pred)
        db.commit()
    except Exception as e:
        print(f"WARNING: Failed to store prediction: {e}")
        db.rollback()


def get_prediction_history(db: Session, symbol: str, limit: int = 50):
    """Get recent prediction history."""
    predictions = (
        db.query(Prediction)
        .filter(Prediction.symbol == symbol)
        .order_by(Prediction.datetime_val.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "datetime": p.datetime_val.strftime("%Y-%m-%d %H:%M:%S"),
            "predicted_price": p.predicted_price,
            "predicted_direction": p.predicted_direction,
            "confidence": p.confidence,
            "timeframe": p.timeframe,
        }
        for p in predictions
    ]
