import React from 'react';
import { motion } from 'framer-motion';
import FutureForecastChart from '../features/Charts/FutureForecastChart';
import useStockStore from '../store/useStockStore';
import LivePrice from '../components/LivePrice';
import PredictionCard from '../components/PredictionCard';

export default function Analytics() {
  const { selectedSymbol } = useStockStore();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1600px] mx-auto space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white mb-2">
            Advanced Analytics
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-bold">
            ARIMA/SARIMA Forecasting & Deep Analysis for {selectedSymbol}
          </p>
        </div>
        <LivePrice symbol={selectedSymbol} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <FutureForecastChart symbol={selectedSymbol} />
        </div>
        <div className="lg:col-span-4">
          <PredictionCard symbol={selectedSymbol} />
        </div>
      </div>
    </motion.div>
  );
}
