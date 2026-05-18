"""
Signal API routes - Buy/Sell/Hold signals.
"""
import os
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from services.signal_service import get_signal, get_signal_history

router = APIRouter()

DEFAULT_SYMBOL = os.getenv("STOCK_SYMBOL", "AAPL")


@router.get("/{symbol}")
async def signal(symbol: str = DEFAULT_SYMBOL, db: Session = Depends(get_db)):
    """Return Buy/Sell/Hold signal with reason and confidence."""
    result = get_signal(db, symbol.upper())
    return result


@router.get("/{symbol}/history")
async def signal_history(
    symbol: str = DEFAULT_SYMBOL,
    limit: int = Query(50),
    db: Session = Depends(get_db),
):
    """Return signal history."""
    history = get_signal_history(db, symbol.upper(), limit)
    return {"symbol": symbol.upper(), "history": history}
