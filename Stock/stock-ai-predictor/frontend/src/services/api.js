import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Stock APIs
export const getStockHistory = (symbol = 'AAPL', days = 365) =>
  api.get(`/stock/history/${symbol}?days=${days}`);

export const getLivePrice = (symbol = 'AAPL') =>
  api.get(`/stock/live/${symbol}`);

export const refreshStockData = (symbol = 'AAPL') =>
  api.post(`/stock/refresh/${symbol}`);

// Prediction APIs
export const getPrediction = (symbol = 'AAPL', timeframe = 'short-term') =>
  api.get(`/prediction/${symbol}?timeframe=${timeframe}`);

export const getBothPredictions = (symbol = 'AAPL') =>
  api.get(`/prediction/${symbol}/both`);

// Signal APIs
export const getSignal = (symbol = 'AAPL') =>
  api.get(`/signal/${symbol}`);

// Chat APIs
export const sendChatMessage = (question, symbol = 'AAPL') =>
  api.post('/chat', { question, symbol });

export const getChatHistory = (symbol = 'AAPL') =>
  api.get(`/chat/history/${symbol}`);

// Reports APIs
export const getReports = (symbol = 'AAPL') =>
  api.get(`/reports/${symbol}`);

export default api;
