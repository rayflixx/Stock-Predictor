import { Search, Bell, Moon, Sun, User, ChevronDown, Menu } from 'lucide-react';
import useStockStore from '../../store/useStockStore';
import { useState } from 'react';

const SUGGESTED_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank' },
  { symbol: 'TCS.NS', name: 'TCS' },
  { symbol: 'MSFT', name: 'Microsoft Corp.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'NVDA', name: 'Nvidia Corp.' },
];

export default function Header({ onMenuClick }) {
  const { selectedSymbol, setSelectedSymbol, isDarkMode, toggleDarkMode } = useStockStore();
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredStocks = SUGGESTED_STOCKS.filter(s => 
    s.symbol.toLowerCase().includes(search.toLowerCase()) || 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <header className="h-20 bg-white/80 dark:bg-[#061426]/80 backdrop-blur-md border-b border-slate-200/50 dark:border-white/5 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors"
        >
          <Menu className="w-6 h-6 text-slate-500" />
        </button>
        {/* Search Bar */}
        <div className="relative w-64 md:w-96 group hidden sm:block">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-primary-500">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="text"
          placeholder="Search stocks (AAPL, RIL, MSFT...)"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          className="w-full pl-12 pr-4 py-2.5 bg-slate-100 dark:bg-navy-900 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500/20 transition-all"
        />
        
        {showDropdown && (search || filteredStocks.length > 0) && (
          <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-navy-900 rounded-2xl shadow-2xl border border-slate-200/50 dark:border-white/10 overflow-hidden z-50">
            {filteredStocks.map(stock => (
              <button
                key={stock.symbol}
                onClick={() => {
                  setSelectedSymbol(stock.symbol);
                  setSearch('');
                  setShowDropdown(false);
                }}
                className="w-full px-6 py-3 text-left hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-between group transition-colors"
              >
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">{stock.symbol}</span>
                  <p className="text-xs text-slate-500">{stock.name}</p>
                </div>
                {selectedSymbol === stock.symbol && (
                  <div className="w-2 h-2 bg-primary-500 rounded-full" />
                )}
              </button>
            ))}
            {filteredStocks.length === 0 && (
              <div className="p-4 text-center text-sm text-slate-500">No stocks found</div>
            )}
          </div>
        )}
      </div>
    </div>

      {/* Actions */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleDarkMode}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors text-slate-500"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button className="p-2.5 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors text-slate-500 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-navy-950" />
          </button>
        </div>

        <div className="h-8 w-[1px] bg-slate-200 dark:bg-white/10 mx-2" />

        <div className="flex items-center gap-3 pl-2 group cursor-pointer">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-slate-900 dark:text-white">Gaurav</p>
            <p className="text-[10px] font-medium text-emerald-500 uppercase tracking-wider">Investor Pro</p>
          </div>
          <div className="w-10 h-10 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-navy-800 dark:to-navy-900 rounded-xl flex items-center justify-center border border-slate-200/50 dark:border-white/5">
            <User className="w-6 h-6 text-slate-400" />
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 group-hover:translate-y-0.5 transition-transform" />
        </div>
      </div>
    </header>
  );
}
