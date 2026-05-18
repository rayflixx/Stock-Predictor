"""
Stock API routes - historical and live price data.
"""
import os
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from services.stock_service import get_historical_data, get_latest_price, fetch_live_price, refresh_stock_data

router = APIRouter()

DEFAULT_SYMBOL = os.getenv("STOCK_SYMBOL", "AAPL")


@router.get("/history/{symbol}")
async def stock_history(
    symbol: str = DEFAULT_SYMBOL,
    days: int = Query(365, description="Number of days of history"),
    db: Session = Depends(get_db),
):
    """Return historical OHLCV data for charting."""
    data = get_historical_data(db, symbol.upper(), days)
    if not data:
        raise HTTPException(status_code=404, detail=f"No data found for {symbol}")
    return {
        "symbol": symbol.upper(),
        "count": len(data),
        "data": data,
    }


@router.get("/live/{symbol}")
async def stock_live(symbol: str = DEFAULT_SYMBOL, db: Session = Depends(get_db)):
    """Return latest stock price (live from Finnhub or latest from DB)."""
    # Try live price first
    live = fetch_live_price(symbol.upper())
    if live:
        return live

    # Fallback to database
    latest = get_latest_price(db, symbol.upper())
    if not latest:
        raise HTTPException(status_code=404, detail=f"No price data for {symbol}")
    return latest


@router.post("/refresh/{symbol}")
async def refresh_data(symbol: str = DEFAULT_SYMBOL, db: Session = Depends(get_db)):
    """Refresh stock data from yfinance."""
    count = refresh_stock_data(db, symbol.upper())
    return {"symbol": symbol.upper(), "new_records": count}
