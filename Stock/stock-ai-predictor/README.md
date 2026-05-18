# 🤖 AI Stock Predictor

An AI-powered stock prediction and analysis web application for **AAPL (Apple Inc.)**. Features real-time candlestick charts, technical indicators, Buy/Sell/Hold signals, ML-based price predictions, and an AI chatbot.

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green) ![XGBoost](https://img.shields.io/badge/XGBoost-ML-orange) ![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-cyan)

## ✨ Features

- 📈 **Live Candlestick Chart** - TradingView Lightweight Charts with volume overlay
- 💰 **Live Price** - Real-time price updates via Finnhub (or DB fallback)
- 🟢🔴🟡 **Buy/Sell/Hold Signals** - Based on RSI, MACD, MA crossovers + ML predictions
- ⚡ **Short-term & Long-term Predictions** - XGBoost-powered direction and price forecasts
- 🤖 **AI Chatbot** - OpenAI-powered stock analysis assistant (with offline fallback)
- 📋 **Financial Reports** - Quarterly earnings data
- 🗄️ **PostgreSQL/SQLite Database** - Stores prices, indicators, predictions, signals, reports, chat history

## 🚀 Quick Start

### Prerequisites

- **Python 3.9+** (for backend)
- **Node.js 18+** (for frontend)
- **PostgreSQL** (optional, uses SQLite by default)

### 1️⃣ Clone and Setup Environment

```bash
cd stock-ai-predictor

# Copy environment template
cp .env.example backend/.env
```

Edit `backend/.env` and add your API keys:
```
OPENAI_API_KEY=your_openai_key_here
FINNHUB_API_KEY=your_finnhub_key_here
```

> **Note**: The app works without API keys! Historical data uses yfinance (free), and the chatbot has a smart fallback mode.

### 2️⃣ Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the backend
uvicorn main:app --reload --port 8000
```

The backend will:
- Create the SQLite database automatically
- Fetch 2 years of AAPL historical data from yfinance
- Calculate technical indicators
- Train the ML model on first prediction request

API docs available at: `http://localhost:8000/docs`

### 3️⃣ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

## 🏗️ Project Structure

```
stock-ai-predictor/
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── requirements.txt     # Python dependencies
│   ├── .env                 # Environment variables
│   ├── database/            # DB connection & seeding
│   ├── models/              # SQLAlchemy ORM models
│   ├── routes/              # API endpoints
│   ├── services/            # Business logic
│   └── ml/                  # XGBoost model
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Dashboard & Reports
│   │   └── services/        # Axios API client
│   └── package.json
├── .env.example
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stock/history/{symbol}` | Historical OHLCV data |
| GET | `/api/stock/live/{symbol}` | Latest stock price |
| GET | `/api/prediction/{symbol}` | AI prediction (direction + price) |
| GET | `/api/prediction/{symbol}/both` | Short-term & long-term predictions |
| GET | `/api/signal/{symbol}` | Buy/Sell/Hold signal |
| POST | `/api/chat` | AI chatbot |
| GET | `/api/reports/{symbol}` | Financial reports |

## 🧠 ML Model

- **Algorithm**: XGBoost Classifier (with Random Forest fallback)
- **Features**: Close price, Volume, MA20, MA50, RSI, MACD, Price Change, Volatility
- **Output**: Up/Down direction + confidence score
- **Auto-training**: Model retrains every 24 hours

## 📊 Signal Logic

| Signal | Conditions |
|--------|-----------|
| **Buy** 🟢 | RSI < 30, price > MA20, MACD bullish, ML predicts Up |
| **Sell** 🔴 | RSI > 70, price < MA20, MACD bearish, ML predicts Down |
| **Hold** 🟡 | Mixed signals or low confidence |

## 🛡️ Database Tables

1. `stock_prices` - OHLCV price data
2. `technical_indicators` - MA20, MA50, RSI, MACD, Volatility
3. `predictions` - ML prediction history
4. `signals` - Buy/Sell/Hold signal history
5. `stock_reports` - Quarterly financial reports
6. `chat_history` - AI chatbot conversation log

## ⚠️ Disclaimer

This is an **educational AI tool**. It does **NOT** provide financial advice. Do not make investment decisions based solely on this application. Always consult a certified financial advisor.

## 📝 License

MIT License
