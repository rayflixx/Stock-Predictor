import { motion } from 'framer-motion';
import useStockStore from '../store/useStockStore';
import ReportTable from '../components/ReportTable';
import { 
  FileText, 
  Download, 
  PieChart, 
  BarChart2, 
  TrendingUp, 
  Info,
  Building2,
  DollarSign,
  Briefcase,
  Users,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

export default function Reports() {
  const { selectedSymbol } = useStockStore();

  const handleExport = () => {
    // Basic frontend PDF export using browser's print to PDF
    window.print();
  };

  const fundamentals = [
    { label: 'P/E Ratio', value: '28.4', trend: 'down', info: 'Price to Earnings' },
    { label: 'Market Cap', value: '$2.84T', trend: 'up', info: 'Total valuation' },
    { label: 'EPS', value: '6.42', trend: 'up', info: 'Earnings per share' },
    { label: 'ROE', value: '18.2%', trend: 'up', info: 'Return on equity' },
    { label: 'Div. Yield', value: '0.8%', trend: 'stable', info: 'Annual dividend' },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12 px-4">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-8">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-amber-500 rounded-2xl shadow-xl shadow-amber-500/30">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                Institutional Reports
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{selectedSymbol} Financial Deep-Dive</span>
              </div>
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-bold max-w-xl">
            Comprehensive quarterly earnings analysis, financial statements, and AI-driven growth forecasting.
          </p>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={handleExport}
            className="flex items-center gap-3 px-8 py-4 bg-primary-600 text-white rounded-[1.5rem] font-black text-sm shadow-2xl shadow-primary-600/30 hover:bg-primary-700 hover:-translate-y-1 active:scale-95 transition-all"
          >
            <Download className="w-5 h-5" />
            DOWNLOAD FULL REPORT
          </button>
        </div>
      </div>

      {/* Fundamentals Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-12">
        {fundamentals.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="premium-card p-6 border-slate-100 group hover:border-primary-500/20"
          >
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{item.label}</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{item.value}</h3>
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${item.trend === 'up' ? 'bg-emerald-500' : item.trend === 'down' ? 'bg-red-500' : 'bg-slate-300'}`} />
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.info}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Table Section */}
        <div className="lg:col-span-8 space-y-8">
          <div className="premium-card overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5">
               <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                 <DollarSign className="w-4 h-4 text-primary-600" />
                 Quarterly Financial Summary
               </h3>
            </div>
            <ReportTable symbol={selectedSymbol} />
          </div>

          <div className="premium-card p-8">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 mb-8 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-600" />
              Growth Trajectory
            </h3>
            <div className="grid grid-cols-4 gap-4 h-48 items-end">
              {[40, 65, 45, 90].map((h, i) => (
                <div key={i} className="space-y-4">
                  <div className="relative group">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ delay: i * 0.2, duration: 1 }}
                      className="bg-primary-600 rounded-t-xl group-hover:bg-primary-500 transition-colors"
                    />
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-black">
                      +{h/4}%
                    </div>
                  </div>
                  <p className="text-[10px] font-black text-center text-slate-400">Q{i+1}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Info Section */}
        <div className="lg:col-span-4 space-y-8">
          <div className="premium-card p-8">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 mb-8 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-600" />
              Analyst Consensus
            </h3>
            <div className="space-y-6">
               <div className="flex items-center gap-6">
                 <div className="w-20 h-20 rounded-full border-[6px] border-emerald-500 flex items-center justify-center">
                    <span className="text-xl font-black text-slate-900 dark:text-white">82%</span>
                 </div>
                 <div>
                   <p className="text-lg font-black text-emerald-500 uppercase tracking-tight">Strong Buy</p>
                   <p className="text-xs font-bold text-slate-500">Based on 42 analyst reports</p>
                 </div>
               </div>
               
               <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-white/5">
                 {[
                   { label: 'Goldman Sachs', rating: 'Buy', target: '$210' },
                   { label: 'Morgan Stanley', rating: 'Overweight', target: '$205' },
                   { label: 'J.P. Morgan', rating: 'Neutral', target: '$190' },
                 ].map(rec => (
                   <div key={rec.label} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                     <div>
                       <p className="text-xs font-black">{rec.label}</p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{rec.rating}</p>
                     </div>
                     <span className="text-xs font-black text-primary-600">{rec.target}</span>
                   </div>
                 ))}
               </div>
            </div>
          </div>

          <div className="premium-card p-8 bg-navy-950 border-none text-white relative overflow-hidden">
             <div className="relative z-10">
                <h4 className="text-xs font-black text-primary-500 uppercase tracking-[0.2em] mb-4">Investment Verdict</h4>
                <div className="flex gap-3 mb-6">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                  <p className="text-xs font-bold leading-relaxed text-slate-300">
                    "{selectedSymbol} maintains a fortress balance sheet with $160B in cash reserves, providing massive buffer for R&D expansion."
                  </p>
                </div>
                <button className="w-full py-4 border border-white/20 rounded-2xl text-xs font-black hover:bg-white hover:text-navy-950 transition-all flex items-center justify-center gap-2">
                  VIEW FULL PDF SUMMARY
                  <ChevronRight className="w-4 h-4" />
                </button>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600/20 blur-[60px] rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
