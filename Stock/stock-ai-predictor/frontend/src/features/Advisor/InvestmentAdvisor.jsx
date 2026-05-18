import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, TrendingUp, ShieldAlert, Target, Loader2, ArrowRight } from 'lucide-react';
import api from '../../services/api';

export default function InvestmentAdvisor() {
  const [formData, setFormData] = useState({
    amount: 10000,
    risk_appetite: 'Medium',
    duration: 'Mid-term',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/advisor/advise', formData);
      setResult(data);
    } catch (error) {
      console.error('Advisor Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="premium-card p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-white/10 pb-4">
        <div className="p-3 bg-primary-500/10 rounded-xl">
          <Bot className="w-6 h-6 text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI Investment Advisor</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Smart portfolio recommendations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Investment Amount (₹)
            </label>
            <input
              type="number"
              min="1000"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Risk Appetite
            </label>
            <div className="grid grid-cols-3 gap-3">
              {['Low', 'Medium', 'High'].map((risk) => (
                <button
                  key={risk}
                  type="button"
                  onClick={() => setFormData({ ...formData, risk_appetite: risk })}
                  className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                    formData.risk_appetite === risk
                      ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-500/20'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-navy-950/50 dark:border-white/10 dark:text-slate-300'
                  }`}
                >
                  {risk}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Investment Duration
            </label>
            <select
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="input-field cursor-pointer"
            >
              <option value="Short-term">Short-term (&lt; 1 Year)</option>
              <option value="Mid-term">Mid-term (1-3 Years)</option>
              <option value="Long-term">Long-term (5+ Years)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Generate AI Strategy
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Results */}
        <div className="h-full">
          {result ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card h-full p-6 space-y-6"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-navy-950/50 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                    <Target className="w-4 h-4" /> Projected Value
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    ₹{result.projected_value.toLocaleString()}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-navy-950/50 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                    <TrendingUp className="w-4 h-4 text-emerald-500" /> Expected Return
                  </div>
                  <div className="text-2xl font-bold text-emerald-500">
                    +{result.expected_growth_pct}%
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Recommended Allocation</h3>
                  <span className="text-sm font-medium px-2 py-1 bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 rounded-lg">
                    AI Confidence: {result.confidence_score}%
                  </span>
                </div>
                <div className="space-y-3">
                  {result.allocations.map((alloc) => (
                    <div key={alloc.symbol} className="flex items-center justify-between p-3 border border-slate-100 dark:border-white/5 rounded-xl bg-white dark:bg-navy-900/40">
                      <div className="font-medium">{alloc.symbol}</div>
                      <div className="flex gap-4 text-sm text-slate-600 dark:text-slate-300">
                        <span>{alloc.percentage}%</span>
                        <span className="font-semibold">₹{alloc.allocation.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 rounded-xl">
                <ShieldAlert className="w-5 h-5 text-amber-500 mt-0.5" />
                <div>
                  <div className="font-semibold text-amber-800 dark:text-amber-400">Risk Profile: {result.risk_appetite}</div>
                  <div className="text-sm text-amber-700 dark:text-amber-300 mt-1">{result.diversification_suggestion}</div>
                </div>
              </div>

            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
              <Bot className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-4" />
              <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300">Awaiting Inputs</h3>
              <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
                Enter your investment details on the left to generate a personalized AI strategy.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
