"""
Advisor Service - Smart investment advisory logic based on risk and duration.
"""
from typing import Dict
import random

def generate_investment_advice(amount: float, risk_appetite: str, duration: str, preferred_stocks: list = None) -> Dict:
    """
    Generate an AI investment recommendation based on user inputs.
    """
    stocks = preferred_stocks if preferred_stocks else []
    
    # Simple rule-based logic combined with some randomness to simulate an AI engine
    # In a real scenario, this would use a proper portfolio optimization algorithm (e.g., Markowitz)
    
    allocations = []
    
    if risk_appetite.lower() == "low":
        expected_annual_return = 0.08
        risk_score = 30
        stocks_to_use = ["HDFCBANK.NS", "AAPL", "MSFT", "TCS.NS"]
        confidence = random.randint(85, 95)
    elif risk_appetite.lower() == "medium":
        expected_annual_return = 0.15
        risk_score = 60
        stocks_to_use = ["AAPL", "RELIANCE.NS", "NVDA", "MSFT"]
        confidence = random.randint(75, 88)
    else: # high
        expected_annual_return = 0.25
        risk_score = 90
        stocks_to_use = ["TSLA", "NVDA", "AAPL"]
        confidence = random.randint(60, 75)
        
    if not stocks:
        stocks = random.sample(stocks_to_use, min(3, len(stocks_to_use)))
        
    # Calculate duration in years
    years = 1
    if duration.lower() == "short-term":
        years = 0.5
    elif duration.lower() == "mid-term":
        years = 3
    elif duration.lower() == "long-term":
        years = 5
        
    # Allocate evenly
    alloc_amount = round(amount / len(stocks), 2)
    for s in stocks:
        allocations.append({
            "symbol": s,
            "allocation": alloc_amount,
            "percentage": round(100 / len(stocks), 2)
        })
        
    # Calculate projected value (Compound interest)
    projected_value = amount * ((1 + expected_annual_return) ** years)
    expected_growth = ((projected_value - amount) / amount) * 100
    
    return {
        "investment_amount": amount,
        "risk_appetite": risk_appetite,
        "duration": duration,
        "recommended_stocks": stocks,
        "allocations": allocations,
        "projected_value": round(projected_value, 2),
        "expected_growth_pct": round(expected_growth, 2),
        "confidence_score": confidence,
        "risk_level": risk_score,
        "diversification_suggestion": "Consider adding ETFs to balance this portfolio." if len(stocks) < 3 else "Good diversification.",
        "action": "Buy" if expected_growth > 5 else "Hold"
    }
