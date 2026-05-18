import React, { useEffect, useState } from 'react';
import { useWatchlistStore } from '../../store/useWatchlistStore';
import api from '../../services/api';
import { Star, TrendingUp, TrendingDown, Trash2, Plus, Loader2 } from 'lucide-react';

export default function Watchlist() {
  const { watchlist, addStock, removeStock } = useWatchlistStore();
  const [stockData, setStockData] = useState({});
  const [loading, setLoading] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');

  const loadData = async () => {
    setLoading(true);
    const newData = {};
    for (const symbol of watchlist) {
      try {
        const { data: res } = await api.get(`/stock/live/${symbol}`);
        if (res && res.price) {
          newData[symbol] = res;
        }
      } catch (e) {
        console.error(`Failed to fetch ${symbol}`);
      }
    }
    setStockData(newData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // Set up polling every 60 seconds
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, [watchlist]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (newSymbol.trim()) {
      addStock(newSymbol.trim().toUpperCase());
      setNewSymbol('');
    }
  };

  return (
    <div className="premium-card p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
          My Watchlist
        </h2>
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            placeholder="Symbol (e.g. AAPL)"
            className="px-3 py-1.5 border border-slate-200 dark:border-white/10 rounded-lg bg-slate-50 dark:bg-navy-950/50 text-sm focus:outline-none focus:border-primary-500"
          />
          <button type="submit" className="p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            <Plus className="w-5 h-5" />
          </button>
        </form>
      </div>

      <div className="space-y-3 relative">
        {loading && Object.keys(stockData).length === 0 && (
          <div className="absolute inset-0 z-10 flex justify-center items-center bg-white/50 dark:bg-navy-900/50 backdrop-blur-sm">
            <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
          </div>
        )}
        
        {watchlist.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No stocks in watchlist. Add one to get started.
          </div>
        ) : (
          watchlist.map(symbol => {
            const data = stockData[symbol];
            const change = data?.change || 0;
            const changePct = data?.change_percent || 0;
            const isPositive = change >= 0;

            return (
              <div key={symbol} className="flex items-center justify-between p-4 glass-card-hover bg-white dark:bg-navy-900/40 border border-slate-100 dark:border-white/5 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="font-bold text-lg">{symbol}</div>
                  {data && (
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900 dark:text-white">₹{Number(data.price).toLocaleString()}</span>
                      <span className={`text-xs font-medium flex items-center gap-1 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {isPositive ? '+' : ''}{changePct.toFixed(2)}%
                      </span>
                    </div>
                  )}
                  {!data && !loading && (
                    <span className="text-sm text-slate-400">Loading...</span>
                  )}
                </div>
                
                <button 
                  onClick={() => removeStock(symbol)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
