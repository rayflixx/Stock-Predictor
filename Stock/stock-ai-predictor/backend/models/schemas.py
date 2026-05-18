"""
SQLAlchemy ORM models and Pydantic schemas for the stock predictor.
"""
from datetime import datetime
from typing import Optional, List
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from pydantic import BaseModel
from database.connection import Base


# --- SQLAlchemy ORM Models ----------------------------------------

class StockPrice(Base):
    __tablename__ = "stock_prices"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    datetime_val = Column(DateTime, nullable=False)
    open = Column(Float)
    high = Column(Float)
    low = Column(Float)
    close = Column(Float)
    volume = Column(Float)


class TechnicalIndicator(Base):
    __tablename__ = "technical_indicators"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    datetime_val = Column(DateTime, nullable=False)
    ma20 = Column(Float)
    ma50 = Column(Float)
    rsi = Column(Float)
    macd = Column(Float)
    volatility = Column(Float)


class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    datetime_val = Column(DateTime, default=datetime.utcnow)
    predicted_price = Column(Float)
    predicted_direction = Column(String(10))  # Up / Down
    confidence = Column(Float)
    timeframe = Column(String(20), default="short-term")  # short-term / long-term


class Signal(Base):
    __tablename__ = "signals"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    datetime_val = Column(DateTime, default=datetime.utcnow)
    signal_type = Column(String(10))  # Buy / Sell / Hold
    reason = Column(Text)
    confidence = Column(Float)
    timeframe = Column(String(20))


class StockReport(Base):
    __tablename__ = "stock_reports"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False, index=True)
    report_date = Column(DateTime)
    revenue = Column(Float)
    profit = Column(Float)
    debt = Column(Float)
    eps = Column(Float)
    pe_ratio = Column(Float)
    summary = Column(Text)


class ChatHistory(Base):
    __tablename__ = "chat_history"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(10), nullable=False)
    user_question = Column(Text, nullable=False)
    ai_answer = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


# --- Pydantic Schemas ---------------------------------------------

class StockPriceSchema(BaseModel):
    datetime_val: str
    open: float
    high: float
    low: float
    close: float
    volume: float

    class Config:
        from_attributes = True


class IndicatorSchema(BaseModel):
    datetime_val: str
    ma20: Optional[float] = None
    ma50: Optional[float] = None
    rsi: Optional[float] = None
    macd: Optional[float] = None
    volatility: Optional[float] = None

    class Config:
        from_attributes = True


class PredictionSchema(BaseModel):
    symbol: str
    predicted_price: Optional[float] = None
    predicted_direction: str
    confidence: float
    timeframe: str = "short-term"


class SignalSchema(BaseModel):
    symbol: str
    signal_type: str
    reason: str
    confidence: float
    timeframe: str


class ChatRequest(BaseModel):
    question: str
    symbol: str = "AAPL"


class ChatResponse(BaseModel):
    answer: str
    symbol: str
    question: str


class ReportSchema(BaseModel):
    id: int
    symbol: str
    report_date: Optional[str] = None
    revenue: Optional[float] = None
    profit: Optional[float] = None
    debt: Optional[float] = None
    eps: Optional[float] = None
    pe_ratio: Optional[float] = None
    summary: Optional[str] = None

    class Config:
        from_attributes = True
