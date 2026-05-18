import { 
  LayoutDashboard, 
  TrendingUp, 
  FileText, 
  Settings, 
  HelpCircle, 
  LogOut,
  ChevronRight,
  Zap,
  BarChart2,
  PieChart,
  X
} from 'lucide-react';

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { id: 'analytics', label: 'AI Analytics', icon: Zap, path: '/analytics' },
  { id: 'markets', label: 'Market View', icon: BarChart2, path: '/markets' },
  { id: 'portfolio', label: 'Watchlist', icon: PieChart, path: '/watchlist' },
  { id: 'reports', label: 'Stock Reports', icon: FileText, path: '/reports' },
];

const SECONDARY_ITEMS = [
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help Center', icon: HelpCircle },
];

import { useLocation, useNavigate } from 'react-router-dom';

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-[#061426] border-r border-slate-200 dark:border-white/5 
      flex flex-col h-screen transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      <div className="p-8 flex items-center justify-between">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/20 group-hover:scale-110 transition-transform">
            <TrendingUp className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-black tracking-tighter text-slate-900 dark:text-white">
            STOCK<span className="text-primary-600">AI</span>
          </span>
        </div>
        <button onClick={onClose} className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl">
          <X className="w-6 h-6 text-slate-500" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-8 overflow-y-auto chat-scrollbar">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4 px-4">
            Main Menu
          </p>
          <ul className="space-y-1.5">
            {MENU_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      navigate(item.path);
                      if (onClose) onClose();
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all group ${
                      isActive 
                        ? 'bg-primary-600 text-white shadow-xl shadow-primary-600/30 translate-x-1' 
                        : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 dark:text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'group-hover:text-primary-600 transition-colors'}`} />
                      <span className="font-black text-sm tracking-tight">{item.label}</span>
                    </div>
                    {isActive && <ChevronRight className="w-4 h-4 opacity-50" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4 px-4">
            Preferences
          </p>
          <ul className="space-y-1.5">
            {SECONDARY_ITEMS.map((item) => (
              <li key={item.id}>
                <button className="w-full flex items-center gap-3 px-4 py-3.5 text-slate-500 dark:text-slate-400 font-bold text-sm hover:bg-slate-50 dark:hover:bg-white/5 rounded-2xl transition-all group">
                  <item.icon className="w-5 h-5 group-hover:text-primary-600 transition-colors" />
                  <span className="font-black tracking-tight">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="p-6 mt-auto">
        <div className="bg-primary-600/5 dark:bg-white/5 rounded-[2rem] p-5 mb-6 border border-primary-600/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-600" />
            </div>
            <span className="text-[10px] font-black dark:text-white uppercase tracking-widest">PRO PLAN</span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mb-4 font-bold leading-relaxed">
            Get unlimited AI insights and real-time market data.
          </p>
          <button className="w-full py-2.5 bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-black hover:bg-slate-50 dark:hover:bg-navy-700 transition-all shadow-sm">
            Upgrade Now
          </button>
        </div>

        <button className="w-full flex items-center gap-3 px-4 py-3.5 text-red-500 font-black text-sm hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition-all">
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
