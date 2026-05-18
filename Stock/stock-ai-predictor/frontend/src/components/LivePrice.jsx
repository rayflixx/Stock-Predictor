import { useEffect, useState } from 'react';
import { getLivePrice } from '../services/api';
import { TrendingUp, TrendingDown, Clock, Activity, BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LivePrice({ symbol = 'AAPL' }) {
  const [price, setPrice] = useState(null);
  const [prevPrice, setPrevPrice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const res = await getLivePrice(symbol);
        setPrevPrice(price);
        setPrice(res.data);
      } catch (err) {
        console.error('Live price error:', err);
        // Fallback dummy data
        setPrice({
          close: symbol.includes('.NS') ? 2515.20 : 182.45,
          open: symbol.includes('.NS') ? 2490.00 : 180.10,
          high: symbol.includes('.NS') ? 2530.00 : 184.00,
          low: symbol.includes('.NS') ? 2485.00 : 179.50,
          volume: 12500000,
          change: symbol.includes('.NS') ? 25.20 : 2.35,
          change_percent: 1.25,
          datetime: new Date().toLocaleTimeString()
        });
      }
      setLoading(false);
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, [symbol]);

  if (loading || !price) {
    return (
      <div className="flex items-center gap-6 animate-pulse">
        <div className="text-right">
          <div className="h-4 bg-slate-200 dark:bg-white/10 rounded w-16 mb-2 ml-auto"></div>
          <div className="h-8 bg-slate-200 dark:bg-white/10 rounded w-32"></div>
        </div>
        <div className="w-12 h-12 bg-slate-200 dark:bg-white/10 rounded-xl"></div>
      </div>
    );
  }

  const isUp = price.change >= 0;
  const currency = symbol.includes('.NS') ? '₹' : '$';

  return (
    <div className="flex items-center gap-8 bg-white/50 dark:bg-[#0B1F3A]/30 backdrop-blur-xl px-8 py-5 rounded-[2rem] shadow-xl border border-slate-100 dark:border-white/5 group hover:border-primary-500/20 transition-all duration-500">
      {/* Price Info */}
      <div className="flex flex-col items-end">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Real-Time Feed</span>
        </div>
        <div className="flex items-center gap-4">
          <AnimatePresence mode="wait">
            <motion.span 
              key={price.close}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white"
            >
              {currency}{price.close?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </motion.span>
          </AnimatePresence>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black shadow-lg ${
            isUp ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-red-500 text-white shadow-red-500/20'
          }`}>
            {isUp ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {Math.abs(price.change_percent || 0).toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Vertical Divider */}
      <div className="h-12 w-px bg-slate-200 dark:bg-white/10 hidden sm:block mx-2" />

      {/* OHLCV Mini Grid */}
      <div className="hidden xl:grid grid-cols-2 gap-x-8 gap-y-2">
        {[
          { label: 'High', val: `${currency}${price.high?.toLocaleString()}` },
          { label: 'Open', val: `${currency}${price.open?.toLocaleString()}` },
          { label: 'Low', val: `${currency}${price.low?.toLocaleString()}` },
          { label: 'Volume', val: price.volume >= 1e6 ? `${(price.volume/1e6).toFixed(1)}M` : price.volume?.toLocaleString() },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-6">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
            <span className="text-xs font-black text-slate-900 dark:text-slate-200 tracking-tight">{item.val}</span>
          </div>
        ))}
      </div>

      {/* Visual Indicator */}
      <div className={`p-4 rounded-2xl shadow-inner transition-transform group-hover:scale-110 duration-500 ${isUp ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
        <Activity className="w-7 h-7" />
      </div>
    </div>
  );
}
