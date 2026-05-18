"""
AI Stock Predictor - FastAPI Backend
"""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from database.connection import engine, Base
from database.init_db import seed_initial_data
from routes.stock import router as stock_router
from routes.prediction import router as prediction_router
from routes.signal import router as signal_router
from routes.chat import router as chat_router
from routes.reports import router as reports_router
from routes.advisor import router as advisor_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create tables and seed data on startup."""
    Base.metadata.create_all(bind=engine)
    print("Database tables created")
    seed_initial_data()
    print("Initial data seeded")
    yield

app = FastAPI(
    title="AI Stock Predictor",
    description="AI-powered stock analysis and prediction API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(stock_router, prefix="/api/stock", tags=["Stock"])
app.include_router(prediction_router, prefix="/api/prediction", tags=["Prediction"])
app.include_router(signal_router, prefix="/api/signal", tags=["Signal"])
app.include_router(chat_router, prefix="/api", tags=["Chat"])
app.include_router(reports_router, prefix="/api/reports", tags=["Reports"])
app.include_router(advisor_router, prefix="/api/advisor", tags=["Advisor"])


@app.get("/")
async def root():
    return {
        "message": "AI Stock Predictor API",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
