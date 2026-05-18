"""
Chat service - AI chatbot powered by OpenAI (with fallback).
"""
import os
from datetime import datetime
from typing import Dict
from sqlalchemy.orm import Session
from models.schemas import ChatHistory

SYSTEM_PROMPT = """You are a stock analysis assistant. Use only the provided stock data to answer questions.
Explain in simple English. Do not give guaranteed financial advice.
Always mention that this is an AI-based prediction and not financial advice.
Be helpful, concise, and data-driven in your responses.
When discussing prices, use specific numbers from the provided data.
Format your response using markdown for better readability."""


def chat(db: Session, question: str, symbol: str) -> Dict:
    """
    Process a chat question with full stock context and history.
    """
    # Gather context
    context = _build_context(db, symbol)

    # Get recent history for context
    history = get_chat_history(db, symbol, limit=5)

    # Try OpenAI
    answer = _call_openai(question, context, history)

    if not answer:
        # Fallback: generate answer from context
        answer = _generate_fallback_answer(question, context, symbol)

    # Store in chat history
    _store_chat(db, symbol, question, answer)

    return {
        "answer": answer,
        "symbol": symbol,
        "question": question,
    }


def _build_context(db: Session, symbol: str) -> str:
    """Build context string from current stock data."""
    parts = []

    # Current price
    try:
        from services.stock_service import get_latest_price
        price = get_latest_price(db, symbol)
        if price:
            parts.append(
                f"Current Stock Data for {symbol}:\n"
                f"- Price: ${price['close']:.2f}\n"
                f"- Open: ${price['open']:.2f}\n"
                f"- High: ${price['high']:.2f}\n"
                f"- Low: ${price['low']:.2f}\n"
                f"- Volume: {price['volume']:,.0f}\n"
                f"- Date: {price['datetime']}"
            )
    except Exception:
        pass

    # Indicators
    try:
        from services.indicator_service import get_latest_indicators
        indicators = get_latest_indicators(db, symbol)
        if indicators and indicators.get("rsi"):
            parts.append(
                f"\nTechnical Indicators:\n"
                f"- MA20: ${indicators['ma20']:.2f}\n"
                f"- MA50: ${indicators['ma50']:.2f}\n"
                f"- RSI: {indicators['rsi']:.2f}\n"
                f"- MACD: {indicators['macd']:.4f}\n"
                f"- Volatility: {indicators['volatility']:.4f}"
            )
    except Exception:
        pass

    # Signal
    try:
        from services.signal_service import get_signal
        signal = get_signal(db, symbol)
        if signal:
            parts.append(
                f"\nCurrent Signal: {signal['signal_type']}\n"
                f"- Confidence: {signal['confidence']:.0%}\n"
                f"- Reason: {signal['reason']}"
            )
    except Exception:
        pass

    # Prediction
    try:
        from services.prediction_service import get_prediction
        pred = get_prediction(db, symbol, "short-term")
        if pred and pred.get("predicted_price"):
            parts.append(
                f"\nAI Prediction (Short-term):\n"
                f"- Direction: {pred['predicted_direction']}\n"
                f"- Predicted Price: ${pred['predicted_price']:.2f}\n"
                f"- Confidence: {pred['confidence']:.0%}"
            )
    except Exception:
        pass

    # Reports
    try:
        from models.schemas import StockReport
        reports = (
            db.query(StockReport)
            .filter(StockReport.symbol == symbol)
            .order_by(StockReport.report_date.desc())
            .limit(2)
            .all()
        )
        if reports:
            report_text = "\nRecent Reports:\n"
            for r in reports:
                report_text += (
                    f"- {r.report_date.strftime('%Y-%m-%d') if r.report_date else 'N/A'}: "
                    f"Revenue ${r.revenue:,.0f}M, EPS ${r.eps:.2f}, "
                    f"P/E {r.pe_ratio:.1f} - {r.summary[:100]}...\n"
                )
            parts.append(report_text)
    except Exception:
        pass

    return "\n".join(parts) if parts else f"Limited data available for {symbol}."


def _call_openai(question: str, context: str, history: list = None) -> str:
    """Call OpenAI API for chat response with history."""
    api_key = os.getenv("OPENAI_API_KEY", "")
    if not api_key:
        return ""

    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)
        model = os.getenv("OPENAI_MODEL", "gpt-3.5-turbo")

        messages = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "system", "content": f"Stock Data Context:\n{context}"},
        ]

        # Add history
        if history:
            for msg in history:
                messages.append({"role": "user", "content": msg["question"]})
                messages.append({"role": "assistant", "content": msg["answer"]})

        # Add current question
        messages.append({"role": "user", "content": question})

        response = client.chat.completions.create(
            model=model,
            messages=messages,
            max_tokens=800,
            temperature=0.7,
        )

        return response.choices[0].message.content

    except Exception as e:
        print(f"WARNING: OpenAI API error: {e}")
        return ""


def _generate_fallback_answer(question: str, context: str, symbol: str) -> str:
    """Generate a basic answer when OpenAI is unavailable."""
    question_lower = question.lower()

    answer = f"[ANALYSIS] **{symbol} Analysis** (AI Offline - Using Data-Driven Response)\n\n"

    if any(word in question_lower for word in ["price", "cost", "worth", "trading"]):
        answer += f"Here's the current data I have:\n\n{context}\n\n"
        answer += "[INFO] *For more detailed analysis, please configure the OpenAI API key.*"
    elif any(word in question_lower for word in ["buy", "sell", "signal", "recommend"]):
        answer += f"Based on the available indicators:\n\n{context}\n\n"
        answer += ("CAUTION: *This is not financial advice. Please do your own research "
                   "and consult a financial advisor before making investment decisions.*")
    elif any(word in question_lower for word in ["predict", "forecast", "future"]):
        answer += f"Current analysis data:\n\n{context}\n\n"
        answer += ("[PREDICTION] *Predictions are based on historical patterns and technical indicators. "
                   "Past performance does not guarantee future results.*")
    else:
        answer += f"Here's what I know about {symbol}:\n\n{context}\n\n"
        answer += "[INFO] *Configure the OpenAI API key for more intelligent responses.*"

    answer += "\n\n---\n*CAUTION: Disclaimer: This is an AI-based analysis and not financial advice.*"
    return answer


def _store_chat(db: Session, symbol: str, question: str, answer: str):
    """Store chat interaction."""
    try:
        chat_entry = ChatHistory(
            symbol=symbol,
            user_question=question,
            ai_answer=answer,
            created_at=datetime.utcnow(),
        )
        db.add(chat_entry)
        db.commit()
    except Exception as e:
        print(f"WARNING: Failed to store chat: {e}")
        db.rollback()


def get_chat_history(db: Session, symbol: str, limit: int = 50):
    """Get recent chat history."""
    chats = (
        db.query(ChatHistory)
        .filter(ChatHistory.symbol == symbol)
        .order_by(ChatHistory.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "question": c.user_question,
            "answer": c.ai_answer,
            "created_at": c.created_at.strftime("%Y-%m-%d %H:%M:%S") if c.created_at else None,
        }
        for c in reversed(chats)
    ]
