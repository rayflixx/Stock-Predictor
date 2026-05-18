import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bookmark, 
  TrendingUp, 
  TrendingDown, 
  Trash2, 
  Search, 
  Plus, 
  ExternalLink, 
  Filter,
  Star,
  Zap,
  ShoppingBag,
  Target
} from 'lucide-react';
import useStockStore from '../store/useStockStore';
import { useState, useMemo } from 'react';
import { cn } from '../utils/cn';

const MOCK_PRICES = {
  'AAPL': { price: 189.45, change: 1.25, up: true, cap: '2.8T', volume: '52M' },
  'RELIANCE.NS': { price: 2984.10, change: -0.45, up: false, cap: '20L Cr', volume: '12M' },
  'HDFCBANK.NS': { price: 1450.25, change: 0.85, up: true, cap: '11L Cr', volume: '8M' },
  'TCS.NS': { price: 3850.00, change: 1.10, up: true, cap: '14L Cr', volume: '2M' },
  'MSFT': { price: 415.20, change: 2.15, up: true, cap: '3.1T', volume: '22M' },
  'TSLA': { price: 175.40, change: -3.20, up: false, cap: '550B', volume: '85M' },
  'NVDA': { price: 875.30, change: 4.50, up: true, cap: '2.1T', volume: '45M' },
};

export default function WatchlistPage() {
  const { watchlist, removeFromWatchlist, setSelectedSymbol, addToWatchlist } = useStockStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');

  const handleRemove = (e, symbol) => {
    e.stopPropagation();
    removeFromWatchlist(symbol);
  };

  const filteredWatchlist = useMemo(() => {
    return watchlist.filter(symbol => 
      symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [watchlist, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto pb-12 px-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary-600/10 text-primary-600 rounded-xl">
              <Star className="w-5 h-5 fill-current" />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Portfolio Tracking</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white mb-2">
            My Watchlist
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold max-w-lg">
            Monitor your strategic assets and real-time market volatility with AI-enhanced data feeds.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
            <input 
              type="text" 
              placeholder="Search watchlist..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 pr-6 py-3 bg-white dark:bg-navy-900 border border-slate-200 dark:border-white/5 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 transition-all w-64"
            />
          </div>
          <button className="p-3 bg-white dark:bg-navy-900 border border-slate-200 dark:border-white/5 rounded-2xl text-slate-500 hover:border-primary-600 transition-all">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Watchlist Items */}
        <div className="lg:col-span-8 space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredWatchlist.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="premium-card p-20 text-center flex flex-col items-center"
              >
                <div className="w-20 h-20 bg-slate-50 dark:bg-white/5 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner">
                  <Bookmark className="w-10 h-10 text-slate-200 dark:text-slate-700" />
                </div>
                <h3 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">Watchlist Empty</h3>
                <p className="text-sm text-slate-500 font-bold max-w-xs mx-auto mb-8">
                  You haven't added any stocks yet. Use the quick add or search bar to build your list.
                </p>
                <button className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Explore Markets
                </button>
              </motion.div>
            ) : (
              filteredWatchlist.map((symbol, index) => {
                const data = MOCK_PRICES[symbol] || { price: 0, change: 0, up: true, cap: 'N/A', volume: 'N/A' };
                return (
                  <motion.div
                    key={symbol}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedSymbol(symbol)}
                    className="premium-card p-6 flex flex-col md:flex-row md:items-center justify-between group cursor-pointer hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="flex items-center gap-6 mb-4 md:mb-0">
                      <div className={cn(
                        "w-16 h-16 rounded-[1.5rem] flex items-center justify-center font-black text-2xl shadow-lg transition-transform group-hover:scale-110",
                        data.up ? "bg-emerald-500 text-white shadow-emerald-500/20" : "bg-red-500 text-white shadow-red-500/20"
                      )}>
                        {symbol[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{symbol}</h4>
                          <span className="px-2 py-0.5 bg-slate-100 dark:bg-white/5 rounded-md text-[8px] font-black uppercase tracking-widest text-slate-500">Equity</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="text-xs font-bold text-slate-400">Cap: <span className="text-slate-900 dark:text-slate-300">{data.cap}</span></p>
                          <p className="text-xs font-bold text-slate-400">Vol: <span className="text-slate-900 dark:text-slate-300">{data.volume}</span></p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-12">
                      <div className="text-right">
                        <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">
                          {symbol.includes('.NS') ? '₹' : '$'}{data.price.toLocaleString()}
                        </p>
                        <div className={cn(
                          "flex items-center justify-end gap-1.5 px-2 py-1 rounded-lg text-xs font-black",
                          data.up ? "text-emerald-500 bg-emerald-500/10" : "text-red-500 bg-red-500/10"
                        )}>
                          {data.up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                          {data.up ? '+' : ''}{data.change}%
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl text-primary-600 hover:bg-primary-600 hover:text-white transition-all shadow-sm">
                          <ShoppingBag className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={(e) => handleRemove(e, symbol)}
                          className="p-3 bg-slate-50 dark:bg-white/5 rounded-2xl text-slate-400 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar Components */}
        <div className="lg:col-span-4 space-y-6">
          <div className="premium-card p-8">
            <h3 className="text-lg font-black mb-6 flex items-center gap-3">
              <Plus className="w-6 h-6 text-primary-600" />
              Quick Asset Entry
            </h3>
            <div className="space-y-4">
              {['MSFT', 'TSLA', 'NVDA', 'AMZN'].map(s => (
                <div key={s} className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-white/5 rounded-[1.5rem] border border-slate-100 dark:border-white/5 group hover:border-primary-600/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-navy-800 flex items-center justify-center font-bold text-slate-900 dark:text-white shadow-sm border border-slate-100 dark:border-white/5">
                      {s[0]}
                    </div>
                    <div>
                      <span className="font-black text-sm block">{s}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Suggested</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => addToWatchlist(s)}
                    disabled={watchlist.includes(s)}
                    className="p-2.5 bg-primary-600 text-white rounded-xl shadow-lg shadow-primary-600/20 hover:scale-105 disabled:opacity-50 disabled:scale-100 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="premium-card p-8 bg-gradient-to-br from-primary-600 to-blue-700 text-white border-none shadow-2xl shadow-primary-600/30 relative overflow-hidden">
            <div className="relative z-10">
              <div className="p-3 bg-white/20 w-fit rounded-2xl mb-6">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black mb-3 tracking-tight">AI Strategy Terminal</h3>
              <p className="text-xs text-white/80 leading-relaxed font-bold mb-8">
                Unlock multi-horizon price targets and institutional order flow analysis for your entire watchlist.
              </p>
              <button className="w-full py-4 bg-white text-primary-600 font-black rounded-2xl shadow-xl hover:-translate-y-1 transition-all active:scale-95">
                Upgrade to Pro Terminal
              </button>
            </div>
            <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/10 blur-[100px] rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
