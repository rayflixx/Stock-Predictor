"""
Database initialization and data seeding.
Fetches historical stock data from yfinance on first run.
"""
import os
from datetime import datetime, timedelta
from database.connection import SessionLocal
from models.schemas import StockPrice, TechnicalIndicator, StockReport


def seed_initial_data():
    """Seed the database with historical stock data if empty."""
    db = SessionLocal()
    symbols = ["AAPL", "RELIANCE.NS", "HDFCBANK.NS", "TCS.NS"]
    
    try:
        for symbol in symbols:
            # Check if data already exists for this symbol
            existing = db.query(StockPrice).filter(StockPrice.symbol == symbol).first()
            if existing:
                print(f"Stock data for {symbol} already exists, skipping")
                continue

            print(f"Fetching historical data for {symbol}...")

            try:
                import yfinance as yf
                ticker = yf.Ticker(symbol)
                hist = ticker.history(period="2y")

                if hist.empty:
                    print(f"No data returned from yfinance for {symbol}, using sample data")
                    _seed_sample_data(db, symbol)
                    continue

                # Insert stock prices
                for idx, row in hist.iterrows():
                    price = StockPrice(
                        symbol=symbol,
                        datetime_val=idx.to_pydatetime(),
                        open=round(float(row["Open"]), 2),
                        high=round(float(row["High"]), 2),
                        low=round(float(row["Low"]), 2),
                        close=round(float(row["Close"]), 2),
                        volume=float(row["Volume"]),
                    )
                    db.add(price)

                db.commit()
                print(f"Seeded {len(hist)} price records for {symbol}")

                # Calculate and store technical indicators
                _calculate_and_store_indicators(db, symbol, hist)

                # Seed sample reports
                _seed_sample_reports(db, symbol)

            except Exception as e:
                print(f"yfinance fetch failed for {symbol}: {e}")
                print(f"Seeding {symbol} with sample data instead...")
                _seed_sample_data(db, symbol)
    finally:
        db.close()


def _calculate_and_store_indicators(db, symbol, hist):
    """Calculate technical indicators from historical data."""
    import numpy as np

    df = hist.copy()
    df["MA20"] = df["Close"].rolling(window=20).mean()
    df["MA50"] = df["Close"].rolling(window=50).mean()

    # RSI
    delta = df["Close"].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df["RSI"] = 100 - (100 / (1 + rs))

    # MACD
    ema12 = df["Close"].ewm(span=12, adjust=False).mean()
    ema26 = df["Close"].ewm(span=26, adjust=False).mean()
    df["MACD"] = ema12 - ema26

    # Volatility (20-day rolling std)
    df["Volatility"] = df["Close"].rolling(window=20).std()

    count = 0
    for idx, row in df.iterrows():
        if np.isnan(row.get("MA50", float("nan"))):
            continue
        indicator = TechnicalIndicator(
            symbol=symbol,
            datetime_val=idx.to_pydatetime(),
            ma20=round(float(row["MA20"]), 4) if not np.isnan(row["MA20"]) else None,
            ma50=round(float(row["MA50"]), 4) if not np.isnan(row["MA50"]) else None,
            rsi=round(float(row["RSI"]), 2) if not np.isnan(row["RSI"]) else None,
            macd=round(float(row["MACD"]), 4) if not np.isnan(row["MACD"]) else None,
            volatility=round(float(row["Volatility"]), 4) if not np.isnan(row["Volatility"]) else None,
        )
        db.add(indicator)
        count += 1

    db.commit()
    print(f"Stored {count} technical indicator records")


def _seed_sample_reports(db, symbol):
    """Seed some sample stock reports."""
    reports = [
        StockReport(
            symbol=symbol,
            report_date=datetime(2024, 10, 31),
            revenue=94930.0,
            profit=14736.0,
            debt=104590.0,
            eps=1.64,
            pe_ratio=28.5,
            summary="Strong Q4 2024 earnings. Revenue grew 6% YoY driven by Services and iPhone sales. Gross margin expanded to 46.2%.",
        ),
        StockReport(
            symbol=symbol,
            report_date=datetime(2024, 7, 31),
            revenue=85777.0,
            profit=21448.0,
            debt=101304.0,
            eps=1.40,
            pe_ratio=30.1,
            summary="Q3 2024 results exceeded expectations. Services revenue hit all-time high. Strong performance in emerging markets.",
        ),
        StockReport(
            symbol=symbol,
            report_date=datetime(2024, 4, 30),
            revenue=90753.0,
            profit=23636.0,
            debt=104550.0,
            eps=1.53,
            pe_ratio=26.8,
            summary="Q2 2024 solid performance. Mac and iPad segments showed recovery. Share buyback program of $110B announced.",
        ),
        StockReport(
            symbol=symbol,
            report_date=datetime(2025, 1, 31),
            revenue=124300.0,
            profit=36330.0,
            debt=97300.0,
            eps=2.40,
            pe_ratio=31.2,
            summary="Record Q1 2025 holiday quarter. Revenue up 4% YoY. AI features driving iPhone 16 upgrades.",
        ),
    ]
    for report in reports:
        db.add(report)
    db.commit()
    print(f"Seeded {len(reports)} sample reports")


def _seed_sample_data(db, symbol):
    """Create minimal sample data when yfinance is unavailable."""
    import random

    base_price = 175.0
    now = datetime.utcnow()

    for i in range(252):  # ~1 year trading days
        dt = now - timedelta(days=252 - i)
        change = random.uniform(-3, 3)
        base_price += change
        base_price = max(base_price, 100)

        price = StockPrice(
            symbol=symbol,
            datetime_val=dt,
            open=round(base_price - random.uniform(0, 2), 2),
            high=round(base_price + random.uniform(0, 3), 2),
            low=round(base_price - random.uniform(0, 3), 2),
            close=round(base_price, 2),
            volume=round(random.uniform(30_000_000, 100_000_000)),
        )
        db.add(price)

    db.commit()
    print(f"Seeded 252 sample price records for {symbol}")
    _seed_sample_reports(db, symbol)
