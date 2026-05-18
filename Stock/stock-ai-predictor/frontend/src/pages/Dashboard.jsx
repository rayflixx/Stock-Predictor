import { motion, AnimatePresence } from 'framer-motion';
import useStockStore from '../store/useStockStore';
import LivePrice from '../components/LivePrice';
import StockChart from '../components/StockChart';
import PredictionCard from '../components/PredictionCard';
import SignalCard from '../components/SignalCard';
import ChatPanel from '../components/ChatPanel';

export default function Dashboard() {
  const { selectedSymbol } = useStockStore();

  return (
    <div className="max-w-[1600px] mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white mb-2">
            Market Overview
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold">
            Real-time AI analysis and price predictions for {selectedSymbol}
          </p>
        </div>
        <LivePrice symbol={selectedSymbol} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={selectedSymbol}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Left Column: Chart & Chat */}
          <div className="lg:col-span-8 space-y-8">
            <StockChart symbol={selectedSymbol} />
            <ChatPanel symbol={selectedSymbol} />
          </div>

          {/* Right Column: AI Insights */}
          <div className="lg:col-span-4 space-y-8">
            <SignalCard symbol={selectedSymbol} />
            <PredictionCard symbol={selectedSymbol} />
            
            {/* Market Sentiment Mini-Card */}
            <div className="premium-card p-6 bg-gradient-to-br from-primary-600 to-blue-500 text-white border-none shadow-primary-600/20">
              <h3 className="text-lg font-black mb-4">Market Sentiment</h3>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold opacity-80 uppercase tracking-widest">AI Confidence</span>
                <span className="text-sm font-black italic">High (84%)</span>
              </div>
              <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden mb-4">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '84%' }}
                  className="bg-white h-full"
                />
              </div>
              <p className="text-xs font-medium leading-relaxed opacity-90">
                Current trend shows strong bullish momentum. Volume is increasing steadily above 20-day average.
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
