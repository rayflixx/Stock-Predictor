import React from 'react';
import Watchlist from '../features/Watchlist/Watchlist';
import InvestmentAdvisor from '../features/Advisor/InvestmentAdvisor';
import { motion } from 'framer-motion';

export default function WatchlistPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1600px] mx-auto space-y-8"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white mb-2">
          Portfolio & Watchlist
        </h1>
        <p className="text-slate-500 dark:text-slate-400 font-bold">
          Track your favorite assets and get AI advisory
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4">
          <Watchlist />
        </div>
        <div className="lg:col-span-8">
          <InvestmentAdvisor />
        </div>
      </div>
    </motion.div>
  );
}
