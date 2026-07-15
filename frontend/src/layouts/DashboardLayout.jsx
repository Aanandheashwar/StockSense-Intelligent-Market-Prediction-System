import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiHome, FiSearch, FiTrendingUp, FiBriefcase, FiStar, 
  FiFileText, FiUser, FiSettings, FiMenu, FiX, FiSun, 
  FiMoon, FiLogOut, FiBell, FiCpu, FiCompass, FiCpu as FiBrain 
} from 'react-icons/fi';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const [alerts, setAlerts] = useState([
    { id: 1, type: 'price', msg: 'AAPL crossed upper boundary $190.00!', unread: true },
    { id: 2, type: 'predict', msg: 'New AI prediction for NVDA shows +6.2% growth forecast!', unread: true },
    { id: 3, type: 'system', msg: 'System updates: Core analytics seeder refreshed.', unread: false }
  ]);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: FiHome },
    { name: 'Stock Explorer', path: '/dashboard/explorer', icon: FiCompass },
    { name: 'AI Forecast', path: '/dashboard/prediction', icon: FiBrain },
    { name: 'Portfolio', path: '/dashboard/portfolio', icon: FiBriefcase },
    { name: 'Watchlist & Market', path: '/dashboard/watchlist', icon: FiStar },
    { name: 'Financial News', path: '/dashboard/news', icon: FiTrendingUp },
    { name: 'Reports', path: '/dashboard/reports', icon: FiFileText },
    { name: 'Profile Settings', path: '/dashboard/profile', icon: FiUser },
  ];

  if (user?.roles?.includes('ROLE_ADMIN')) {
    menuItems.push({ name: 'Admin Control', path: '/dashboard/admin', icon: FiSettings });
  }

  const handleNav = (path) => {
    navigate(path);
  };

  const unreadCount = alerts.filter(a => a.unread).length;

  return (
    <div className="min-h-screen bg-brand-bgLight dark:bg-brand-bgDark text-slate-800 dark:text-slate-100 flex transition-colors duration-300">
      
      {/* Sidebar */}
      <motion.aside 
        animate={{ width: sidebarOpen ? 260 : 70 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden md:flex flex-col bg-white dark:bg-[#1E293B] border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0 z-20 overflow-hidden"
      >
        {/* Logo Section */}
        <div className="h-16 flex items-center px-4 border-b border-slate-200 dark:border-slate-800 shrink-0 justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-lg shadow-glow-primary">
              S
            </div>
            {sidebarOpen && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-xl tracking-tight bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent"
              >
                StockSense
              </motion.span>
            )}
          </div>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {sidebarOpen ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto overflow-x-hidden">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => handleNav(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-brand-primary text-white shadow-glow-primary' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-white' : 'group-hover:scale-110 transition-transform'} />
                {sidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-medium text-sm whitespace-nowrap"
                  >
                    {item.name}
                  </motion.span>
                )}
                
                {/* Tooltip for collapsed state */}
                {!sidebarOpen && (
                  <div className="absolute left-16 bg-slate-900 text-white text-xs rounded px-2 py-1 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Area */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 shrink-0">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all font-medium text-sm"
          >
            <FiLogOut size={18} />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="h-16 bg-white/80 dark:bg-[#0F172A]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sticky top-0 z-30">
          {/* Menu triggers for mobile */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
            >
              <FiMenu size={20} />
            </button>
            
            {/* Quick stats on large monitors */}
            <div className="hidden lg:flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>NASDAQ: 18,245.30 (+1.2%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>S&P 500: 5,432.12 (+0.8%)</span>
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            >
              {theme === 'dark' ? <FiSun size={19} /> : <FiMoon size={19} />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 relative transition-colors"
              >
                <FiBell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-brand-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)}></div>
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-80 bg-white dark:bg-brand-cardDark border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                        <span className="font-bold text-sm">Alerts & Notifications</span>
                        {unreadCount > 0 && (
                          <button 
                            onClick={() => setAlerts(alerts.map(a => ({...a, unread: false})))}
                            className="text-xs text-brand-primary hover:underline"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {alerts.map((alert) => (
                          <div 
                            key={alert.id} 
                            className={`p-3.5 border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 flex items-start gap-3 transition-colors ${
                              alert.unread ? 'bg-brand-primary/5 dark:bg-brand-primary/5' : ''
                            }`}
                          >
                            <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
                              alert.type === 'price' ? 'bg-amber-500' : (alert.type === 'predict' ? 'bg-emerald-500' : 'bg-blue-500')
                            }`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                                {alert.msg}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button 
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <img 
                  src={user?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=80"} 
                  alt="avatar" 
                  className="w-8 h-8 rounded-full border border-brand-primary/20 object-cover"
                />
                <span className="hidden sm:inline text-sm font-semibold pr-1">
                  {user?.firstName || 'User'}
                </span>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)}></div>
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 bg-white dark:bg-brand-cardDark border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-1.5"
                    >
                      <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800/50 mb-1.5">
                        <p className="text-sm font-bold truncate">{user?.firstName} {user?.lastName}</p>
                        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                      </div>
                      
                      <button
                        onClick={() => { setProfileOpen(false); navigate('/dashboard/profile'); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium transition-colors"
                      >
                        <FiUser size={15} />
                        Profile Settings
                      </button>
                      
                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 font-medium transition-colors"
                      >
                        <FiLogOut size={15} />
                        Sign Out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto max-w-[1600px] mx-auto w-full">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Sidebar */}
      {/* (Can be expanded similarly on mobile screen widths if user triggers side nav on mobile device) */}
    </div>
  );
};

export default DashboardLayout;
