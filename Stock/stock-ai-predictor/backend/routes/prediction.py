"""
Prediction API routes.
"""
import os
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from services.prediction_service import get_prediction, get_prediction_history

router = APIRouter()

DEFAULT_SYMBOL = os.getenv("STOCK_SYMBOL", "AAPL")


@router.get("/{symbol}")
async def predict(
    symbol: str = DEFAULT_SYMBOL,
    timeframe: str = Query("short-term", description="short-term or long-term"),
    db: Session = Depends(get_db),
):
    """Return predicted direction, confidence, and predicted price."""
    result = get_prediction(db, symbol.upper(), timeframe)
    return result


@router.get("/{symbol}/both")
async def predict_both(symbol: str = DEFAULT_SYMBOL, db: Session = Depends(get_db)):
    """Return both short-term and long-term predictions."""
    short_term = get_prediction(db, symbol.upper(), "short-term")
    long_term = get_prediction(db, symbol.upper(), "long-term")
    return {
        "symbol": symbol.upper(),
        "short_term": short_term,
        "long_term": long_term,
    }


from services.forecast_service import generate_forecast

@router.get("/{symbol}/history")
async def prediction_history(
    symbol: str = DEFAULT_SYMBOL,
    limit: int = Query(50, description="Number of records"),
    db: Session = Depends(get_db),
):
    """Return prediction history."""
    history = get_prediction_history(db, symbol.upper(), limit)
    return {"symbol": symbol.upper(), "history": history}

@router.get("/forecast/{symbol}")
async def get_forecast(
    symbol: str = DEFAULT_SYMBOL,
    days: int = Query(30, description="Number of days to forecast"),
    db: Session = Depends(get_db)
):
    """Return ARIMA/SARIMA future forecast."""
    result = generate_forecast(db, symbol.upper(), days)
    return result
