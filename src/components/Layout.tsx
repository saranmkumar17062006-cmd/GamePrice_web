import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  Search, 
  Heart, 
  Bell, 
  Sparkles, 
  User, 
  LogOut, 
  Menu, 
  X, 
  WifiOff, 
  Gamepad2 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiService } from '../services/api';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { userProfile, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendConnected, setBackendConnected] = useState(true);

  // Periodic health check on backend
  useEffect(() => {
    const checkConnection = async () => {
      const connected = await ApiService.testConnection();
      setBackendConnected(connected);
    };

    checkConnection();
    const interval = setInterval(checkConnection, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Search', path: '/search', icon: Search },
    { name: 'Wishlist', path: '/wishlist', icon: Heart },
    { name: 'Price Alerts', path: '/alerts', icon: Bell },
    { name: 'AI Insights', path: '/insights', icon: Sparkles },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const handleMobileNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  // Hide layout for Landing, Login, Register, Forgot Password
  const noLayoutPaths = ['/', '/login', '/register', '/forgot-password'];
  const hideLayout = noLayoutPaths.includes(location.pathname);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-dark text-slate-100 flex flex-col items-center justify-center p-6 relative font-sans select-none">
        {/* Pulsing neon radial glow */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-brand-purple/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-brand-blue/5 blur-[120px] pointer-events-none" />

        <div className="flex flex-col items-center gap-6 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-purple to-brand-blue flex items-center justify-center shadow-lg shadow-brand-purple/20">
            <Gamepad2 className="w-9 h-9 text-white animate-pulse" />
          </div>
          
          <div className="text-center">
            <h1 className="font-display font-extrabold text-2xl tracking-wide bg-gradient-to-r from-brand-purple to-brand-blue bg-clip-text text-transparent">
              GamePrice AI
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Price Predictor Console</p>
          </div>

          <div className="w-12 h-12 relative my-2">
            <div className="absolute inset-0 rounded-full border-4 border-brand-purple/10" />
            <div className="absolute inset-0 rounded-full border-4 border-t-brand-purple border-r-brand-blue animate-spin" />
          </div>

          <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase animate-pulse">
            Syncing Neural Link...
          </p>
        </div>
      </div>
    );
  }

  if (hideLayout) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-bg-dark text-slate-100">
      {/* Offline Status Banner */}
      {!backendConnected && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600/90 backdrop-blur-md text-white text-xs font-semibold py-1.5 px-4 flex items-center justify-center gap-2 select-none">
          <WifiOff className="w-4 h-4 animate-bounce" />
          Backend server not connected. Running in Offline/Simulated mode.
        </div>
      )}

      {/* --- DESKTOP SIDEBAR --- */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 glass border-r border-white/5 p-6 select-none bg-bg-darker">
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-purple to-brand-blue flex items-center justify-center shadow-lg shadow-brand-purple/20">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-lg bg-gradient-to-r from-brand-purple to-brand-blue bg-clip-text text-transparent leading-none">
              GAMEPRICE
            </h1>
            <span className="text-[10px] tracking-widest text-slate-400 font-bold">AI FORECASTER</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-300 ${
                    isActive 
                      ? 'bg-gradient-to-r from-brand-purple/20 to-brand-blue/10 border-l-4 border-brand-purple text-brand-purple font-semibold shadow-inner shadow-brand-purple/5' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        {userProfile && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 mt-auto">
            <div className="flex items-center gap-3 min-w-0">
              <img 
                src={userProfile.profileImage} 
                alt={userProfile.name} 
                className="w-9 h-9 rounded-lg bg-bg-dark border border-white/10 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-100 truncate">{userProfile.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{userProfile.email}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>

      {/* --- MOBILE NAV & HEADER --- */}
      <div className="md:hidden flex flex-col w-full z-40">
        <header className="glass border-b border-white/5 p-4 flex items-center justify-between bg-bg-darker">
          <div className="flex items-center gap-2" onClick={() => navigate('/dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-purple to-brand-blue flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-display font-extrabold text-md bg-gradient-to-r from-brand-purple to-brand-blue bg-clip-text text-transparent">
              GamePrice AI
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            {userProfile && (
              <img 
                src={userProfile.profileImage} 
                alt={userProfile.name} 
                onClick={() => navigate('/profile')}
                className="w-8 h-8 rounded-lg border border-white/15 bg-white/5"
              />
            )}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 bg-white/5 border border-white/5 hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="glass border-b border-white/5 bg-bg-darker/95 backdrop-blur-xl absolute top-[65px] left-0 right-0 p-4 flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleMobileNavClick(item.path)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-left ${
                    isActive 
                      ? 'bg-brand-purple/20 text-brand-purple border-l-4 border-brand-purple' 
                      : 'text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {item.name}
                </button>
              );
            })}
            <hr className="border-white/5 my-2" />
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-left text-red-400 hover:bg-red-500/10"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              Sign Out
            </button>
          </div>
        )}
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <main className={`flex-1 flex flex-col p-4 md:p-8 min-h-[calc(100vh-65px)] md:min-h-screen ${!backendConnected ? 'pt-10 md:pt-14' : ''}`}>
        <div className="max-w-7xl w-full mx-auto flex-1 flex flex-col">
          {children}
        </div>
      </main>

      {/* --- MOBILE BOTTOM NAVBAR (Shortcut panel for mobile users) --- */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-white/5 bg-bg-darker/90 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around">
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg text-[10px] font-bold ${
                isActive ? 'text-brand-purple' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.name.split(' ')[0]}
            </NavLink>
          );
        })}
        {userProfile && (
          <NavLink
            to="/profile"
            className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg text-[10px] font-bold ${
              location.pathname === '/profile' ? 'text-brand-purple' : 'text-slate-500'
            }`}
          >
            <img 
              src={userProfile.profileImage} 
              alt={userProfile.name} 
              className="w-5 h-5 rounded-md border border-white/10"
            />
            Profile
          </NavLink>
        )}
      </div>
      {/* Extra space helper on mobile so content does not get covered by bottom nav */}
      <div className="md:hidden h-14" />
    </div>
  );
};
export default Layout;
