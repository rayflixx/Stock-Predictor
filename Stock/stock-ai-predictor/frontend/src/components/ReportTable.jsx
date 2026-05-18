import { useEffect, useState } from 'react';
import { getReports } from '../services/api';
import { FileSearch, TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ReportTable({ symbol = 'AAPL' }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await getReports(symbol);
        setReports(res.data.reports || []);
      } catch (err) {
        console.error('Reports error:', err);
      }
      setLoading(false);
    };
    fetch();
  }, [symbol]);

  const formatCurrency = (val) => {
    if (!val) return '—';
    const isIndian = symbol.includes('.NS');
    const symbolChar = isIndian ? '₹' : '$';
    
    if (val >= 1e6) return `${symbolChar}${(val / 1e3).toFixed(1)}B`;
    if (val >= 1e3) return `${symbolChar}${(val).toFixed(0)}M`;
    return `${symbolChar}${val.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="premium-card p-6 animate-pulse">
        <div className="h-4 bg-slate-100 dark:bg-white/5 rounded w-48 mb-6"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-12 bg-slate-50 dark:bg-white/5 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="premium-card overflow-hidden">
      <div className="px-8 py-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            Quarterly Financials
          </h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Audit Trail · {symbol}</p>
        </div>
        <Activity className="w-5 h-5 text-primary-600" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 dark:bg-white/5">
              {['Fiscal Date', 'Revenue', 'Profit', 'EPS', 'P/E', 'Debt', 'Analysis'].map(header => (
                <th key={header} className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {reports.length > 0 ? (
              reports.map((report, idx) => (
                <motion.tr
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={report.id || idx}
                  className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group"
                >
                  <td className="px-6 py-5 text-xs font-black text-slate-500 dark:text-slate-400 whitespace-nowrap uppercase">
                    {report.report_date ? new Date(report.report_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td className="px-6 py-5 text-sm font-black text-slate-900 dark:text-white">
                    {formatCurrency(report.revenue)}
                  </td>
                  <td className={`px-6 py-5 text-sm font-black ${
                    report.profit >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(report.profit)}
                  </td>
                  <td className="px-6 py-5 text-xs font-black text-slate-500 dark:text-slate-400">
                    {symbol.includes('.NS') ? '₹' : '$'}{report.eps?.toFixed(2) || '—'}
                  </td>
                  <td className="px-6 py-5 text-xs font-black text-slate-500 dark:text-slate-400">
                    {report.pe_ratio?.toFixed(1) || '—'}x
                  </td>
                  <td className="px-6 py-5 text-xs font-black text-red-500/70">
                    {formatCurrency(report.debt)}
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-[10px] font-bold text-slate-400 max-w-[200px] line-clamp-2 italic leading-relaxed group-hover:text-slate-600 dark:group-hover:text-slate-300">
                      {report.summary || 'Operational highlights not available for this period.'}
                    </p>
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <FileSearch className="w-8 h-8 text-slate-200" />
                    <p className="text-sm font-bold text-slate-400 italic">No detailed records found for this symbol.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-8 py-4 bg-slate-50/50 dark:bg-white/5 border-t border-slate-100 dark:border-white/5 flex justify-between items-center">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
          Source: SEC Filings & Exchange Reports
        </p>
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-primary-600" />
          <span className="text-[9px] font-black text-primary-600 uppercase tracking-widest">Live Data Stream</span>
        </div>
      </div>
    </div>
  );
}
