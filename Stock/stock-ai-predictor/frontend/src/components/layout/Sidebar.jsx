import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BarChart3, 
  PieChart, 
  MessageSquare, 
  Settings, 
  TrendingUp,
  Bookmark,
  ChevronRight
} from 'lucide-react';
import { cn } from '../../utils/cn';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: BarChart3, label: 'AI Analytics', path: '/analytics' },
  { icon: PieChart, label: 'Reports', path: '/reports' },
  { icon: MessageSquare, label: 'AI Chat', path: '/chat' },
  { icon: Bookmark, label: 'Watchlist', path: '/watchlist' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-navy-950 text-slate-400 flex flex-col border-r border-white/5 sticky top-0 overflow-y-auto">
      {/* Brand */}
      <div className="p-6 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <TrendingUp className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight tracking-tight">StockPredictor</h1>
            <span className="text-[10px] font-bold text-primary-500 tracking-widest uppercase">Premium AI</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-2">Main Menu</div>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 group",
              isActive 
                ? "bg-primary-600/10 text-primary-400" 
                : "hover:bg-white/5 hover:text-white"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className={cn(
                "w-5 h-5 transition-transform duration-300 group-hover:scale-110",
                "text-slate-400 group-hover:text-primary-400"
              )} />
              <span className="font-medium text-sm">{item.label}</span>
            </div>
            <ChevronRight className={cn(
              "w-4 h-4 opacity-0 transition-all duration-300",
              "group-hover:opacity-100 group-hover:translate-x-1"
            )} />
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 mt-auto">
        <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
          <p className="text-xs font-bold text-white mb-1">Upgrade to Pro</p>
          <p className="text-[10px] text-slate-400 mb-3">Get advanced ML signals & real-time alerts.</p>
          <button className="w-full py-2 bg-primary-600 hover:bg-primary-500 text-white text-xs font-bold rounded-lg transition-colors">
            Get Started
          </button>
        </div>
        
        <button className="w-full flex items-center gap-3 px-4 py-4 mt-2 hover:text-white transition-colors">
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </button>
      </div>
    </aside>
  );
}
