"""
Signal service - generates Buy/Sell/Hold signals based on indicators and ML predictions.
"""
from datetime import datetime
from typing import Dict
from sqlalchemy.orm import Session
from models.schemas import Signal


def get_signal(db: Session, symbol: str) -> Dict:
    """
    Generate trading signal based on technical indicators and ML prediction.

    Buy signal: RSI < 30 OR price > MA20 crossover, MACD bullish, model predicts Up
    Sell signal: RSI > 70 OR price < MA20 crossover, MACD bearish, model predicts Down
    Hold signal: Low confidence or unclear trend
    """
    from services.indicator_service import calculate_indicators
    from services.prediction_service import get_prediction

    indicators = calculate_indicators(db, symbol)
    prediction = get_prediction(db, symbol, "short-term")

    if indicators.get("rsi") is None:
        return {
            "symbol": symbol,
            "signal_type": "Hold",
            "reason": "Insufficient data to generate a reliable signal.",
            "confidence": 0,
            "timeframe": "short-term",
        }

    rsi = indicators.get("rsi", 50)
    macd = indicators.get("macd", 0)
    ma20 = indicators.get("ma20", 0)
    ma50 = indicators.get("ma50", 0)
    current_price = indicators.get("current_price", 0)
    pred_direction = prediction.get("predicted_direction", "Neutral")
    pred_confidence = prediction.get("confidence", 0)

    reasons = []
    buy_score = 0
    sell_score = 0

    # RSI analysis
    if rsi < 30:
        buy_score += 2
        reasons.append(f"RSI is {rsi:.1f} (oversold territory below 30)")
    elif rsi < 40:
        buy_score += 1
        reasons.append(f"RSI is {rsi:.1f} (approaching oversold)")
    elif rsi > 70:
        sell_score += 2
        reasons.append(f"RSI is {rsi:.1f} (overbought territory above 70)")
    elif rsi > 60:
        sell_score += 1
        reasons.append(f"RSI is {rsi:.1f} (approaching overbought)")
    else:
        reasons.append(f"RSI is {rsi:.1f} (neutral zone)")

    # MA crossover
    if current_price > ma20 and ma20 > 0:
        buy_score += 1
        reasons.append(f"Price ${current_price:.2f} is above MA20 ${ma20:.2f} (bullish)")
    elif current_price < ma20 and ma20 > 0:
        sell_score += 1
        reasons.append(f"Price ${current_price:.2f} is below MA20 ${ma20:.2f} (bearish)")

    if ma20 > ma50 and ma50 > 0:
        buy_score += 1
        reasons.append("MA20 is above MA50 (golden cross pattern)")
    elif ma20 < ma50 and ma50 > 0:
        sell_score += 1
        reasons.append("MA20 is below MA50 (death cross pattern)")

    # MACD analysis
    if macd > 0:
        buy_score += 1
        reasons.append(f"MACD is positive ({macd:.4f}) indicating bullish momentum")
    else:
        sell_score += 1
        reasons.append(f"MACD is negative ({macd:.4f}) indicating bearish momentum")

    # ML prediction
    if pred_direction == "Up" and pred_confidence > 0.3:
        buy_score += 2
        reasons.append(f"AI model predicts upward movement ({pred_confidence:.0%} confidence)")
    elif pred_direction == "Down" and pred_confidence > 0.3:
        sell_score += 2
        reasons.append(f"AI model predicts downward movement ({pred_confidence:.0%} confidence)")

    # Determine signal
    total_score = buy_score - sell_score
    if total_score >= 3:
        signal_type = "Buy"
        confidence = min(0.95, total_score / 8.0 + 0.3)
    elif total_score <= -3:
        signal_type = "Sell"
        confidence = min(0.95, abs(total_score) / 8.0 + 0.3)
    else:
        signal_type = "Hold"
        confidence = max(0.1, 1 - abs(total_score) / 8.0)

    confidence = round(confidence, 2)
    reason_text = " | ".join(reasons)

    result = {
        "symbol": symbol,
        "signal_type": signal_type,
        "reason": reason_text,
        "confidence": confidence,
        "timeframe": "short-term",
        "indicators": {
            "rsi": rsi,
            "macd": macd,
            "ma20": ma20,
            "ma50": ma50,
            "current_price": current_price,
        },
        "prediction": {
            "direction": pred_direction,
            "confidence": pred_confidence,
        },
    }

    # Store signal
    _store_signal(db, symbol, result)

    return result


def _store_signal(db: Session, symbol: str, result: Dict):
    """Store signal in database."""
    try:
        signal = Signal(
            symbol=symbol,
            datetime_val=datetime.utcnow(),
            signal_type=result["signal_type"],
            reason=result["reason"],
            confidence=result["confidence"],
            timeframe=result.get("timeframe", "short-term"),
        )
        db.add(signal)
        db.commit()
    except Exception as e:
        print(f"WARNING: Failed to store signal: {e}")
        db.rollback()


def get_signal_history(db: Session, symbol: str, limit: int = 50):
    """Get recent signal history."""
    signals = (
        db.query(Signal)
        .filter(Signal.symbol == symbol)
        .order_by(Signal.datetime_val.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "datetime": s.datetime_val.strftime("%Y-%m-%d %H:%M:%S"),
            "signal_type": s.signal_type,
            "reason": s.reason,
            "confidence": s.confidence,
            "timeframe": s.timeframe,
        }
        for s in signals
    ]
