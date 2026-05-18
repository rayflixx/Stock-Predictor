"""
Advisor API routes - Smart investment advisory endpoints.
"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
from services.advisor_service import generate_investment_advice

router = APIRouter()

class AdvisorRequest(BaseModel):
    amount: float
    risk_appetite: str
    duration: str
    preferred_stocks: Optional[List[str]] = None

@router.post("/advise")
async def get_investment_advice(req: AdvisorRequest):
    """Get AI investment recommendations."""
    result = generate_investment_advice(
        req.amount,
        req.risk_appetite,
        req.duration,
        req.preferred_stocks
    )
    return result
