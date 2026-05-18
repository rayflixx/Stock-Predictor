"""
Chat API routes - AI chatbot for stock questions.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.connection import get_db
from models.schemas import ChatRequest, ChatResponse
from services.chat_service import chat, get_chat_history

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    """
    AI chatbot endpoint.
    Takes user question, fetches stock context, sends to AI, returns response.
    """
    result = chat(db, request.question, request.symbol.upper())
    return result


@router.get("/chat/history/{symbol}")
async def chat_history(symbol: str = "AAPL", db: Session = Depends(get_db)):
    """Get chat history for a symbol."""
    history = get_chat_history(db, symbol.upper())
    return {"symbol": symbol.upper(), "history": history}
