"""
Reports API routes - Stock reports from database.
"""
import os
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from models.schemas import StockReport, ReportSchema

router = APIRouter()

DEFAULT_SYMBOL = os.getenv("STOCK_SYMBOL", "AAPL")


@router.get("/{symbol}")
async def get_reports(
    symbol: str = DEFAULT_SYMBOL,
    limit: int = Query(20, description="Number of reports"),
    db: Session = Depends(get_db),
):
    """Get stock reports from database."""
    reports = (
        db.query(StockReport)
        .filter(StockReport.symbol == symbol.upper())
        .order_by(StockReport.report_date.desc())
        .limit(limit)
        .all()
    )

    return {
        "symbol": symbol.upper(),
        "count": len(reports),
        "reports": [
            {
                "id": r.id,
                "symbol": r.symbol,
                "report_date": r.report_date.strftime("%Y-%m-%d") if r.report_date else None,
                "revenue": r.revenue,
                "profit": r.profit,
                "debt": r.debt,
                "eps": r.eps,
                "pe_ratio": r.pe_ratio,
                "summary": r.summary,
            }
            for r in reports
        ],
    }
