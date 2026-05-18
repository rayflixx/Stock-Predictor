import { useState, useEffect } from 'react';
import { Search, Bell, Sun, Moon, Globe, ChevronDown, TrendingUp, TrendingDown } from 'lucide-react';

const STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services' },
];

export default function Navbar({ currentStock = 'AAPL', onStockChange }) {
  const [isDark, setIsDark] = useState(false);
  const [showStocks, setShowStocks] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <nav className="h-20 bg-white/80 dark:bg-navy-900/80 backdrop-blur-md border-b border-slate-200 dark:border-white/5 sticky top-0 z-40 px-8 flex items-center justify-between">
      <div className="flex items-center gap-8 flex-1">
        {/* Stock Selector Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowStocks(!showStocks)}
            className="flex items-center gap-3 px-4 py-2.5 bg-slate-100 dark:bg-white/5 rounded-2xl hover:bg-slate-200 dark:hover:bg-white/10 transition-all group"
          >
            <div className="flex flex-col items-start text-left">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                Current Stock
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black dark:text-white">{currentStock}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 group-hover:text-primary-600 transition-transform ${showStocks ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </button>

          {showStocks && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowStocks(false)} />
              <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-fade-in">
                <div className="p-4 border-b border-slate-100 dark:border-white/5">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search stocks..." 
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-navy-900 border-none rounded-xl text-xs font-bold focus:ring-2 focus:ring-primary-500/20"
                    />
                  </div>
                </div>
                <div className="py-2 max-h-80 overflow-y-auto">
                  {STOCKS.map((stock) => (
                    <button
                      key={stock.symbol}
                      onClick={() => {
                        onStockChange(stock.symbol);
                        setShowStocks(false);
                      }}
                      className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group"
                    >
                      <div className="flex flex-col items-start">
                        <span className="text-sm font-black dark:text-white group-hover:text-primary-600">{stock.symbol}</span>
                        <span className="text-[10px] text-slate-500 font-bold">{stock.name}</span>
                      </div>
                      {stock.symbol === currentStock && (
                        <div className="w-2 h-2 rounded-full bg-primary-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Global Market Status */}
        <div className="hidden lg:flex items-center gap-6 px-6 border-l border-slate-200 dark:border-white/5">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">NASDAQ</span>
            <div className="flex items-center gap-1 text-emerald-500 text-xs font-black">
              <TrendingUp className="w-3 h-3" />
              +1.24%
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">NIFTY 50</span>
            <div className="flex items-center gap-1 text-red-500 text-xs font-black">
              <TrendingDown className="w-3 h-3" />
              -0.42%
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleDarkMode}
          className="p-2.5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-xl hover:text-primary-600 transition-colors"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        
        <button className="p-2.5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-xl hover:text-primary-600 transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-navy-900" />
        </button>

        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 dark:from-navy-800 dark:to-navy-700 border-2 border-white dark:border-white/10 shadow-sm overflow-hidden">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Gaurav" alt="User" />
        </div>
      </div>
    </nav>
  );
}
