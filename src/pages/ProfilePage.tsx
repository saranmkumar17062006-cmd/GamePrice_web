import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  ShieldCheck, 
  Trash2, 
  History, 
  Bell, 
  Globe, 
  LogOut, 
  Save, 
  Edit2,
  Gamepad2,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../firebase/config';
import { collection, getDocs, writeBatch } from 'firebase/firestore';

export const ProfilePage: React.FC = () => {
  const { user, userProfile, updateName, logout, switchGoogleAccount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [nameVal, setNameVal] = useState(userProfile?.name || '');
  const [isEditingName, setIsEditingName] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [historyList, setHistoryList] = useState<any[]>([]);

  // Settings mock states
  const [currency, setCurrency] = useState('INR');
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  const fetchHistory = async () => {
    if (!user) return;
    try {
      if (db) {
        const snap = await getDocs(collection(db, 'users', user.uid, 'search_history'));
        const list = snap.docs.map(doc => doc.data());
        // Sort local descent
        list.sort((a: any, b: any) => b.searchedAt - a.searchedAt);
        setHistoryList(list);
      } else {
        const localHist = JSON.parse(localStorage.getItem(`gameprice_history_${user.uid}`) || '[]');
        setHistoryList(localHist);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  useEffect(() => {
    if (userProfile?.name) {
      setNameVal(userProfile.name);
    }
  }, [userProfile]);

  const handleUpdateNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameVal.trim() || nameVal === userProfile?.name) {
      setIsEditingName(false);
      return;
    }
    setUpdating(true);
    try {
      await updateName(nameVal.trim());
      setIsEditingName(false);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const handleClearHistory = async () => {
    if (!user) return;
    try {
      if (db) {
        const snap = await getDocs(collection(db, 'users', user.uid, 'search_history'));
        const batch = writeBatch(db);
        snap.docs.forEach(doc => {
          batch.delete(doc.ref);
        });
        await batch.commit();
      } else {
        localStorage.removeItem(`gameprice_history_${user.uid}`);
      }
      setHistoryList([]);
      showToast('Search log history cleared', 'info');
    } catch (err) {
      console.error(err);
      showToast('Failed to clear search history', 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full select-none pb-12">
      {/* Header */}
      <div>
        <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100 flex items-center gap-2">
          <User className="w-6 h-6 text-brand-blue" />
          Settings Profile
        </h2>
        <p className="text-slate-400 text-xs mt-1">Manage user account identifiers, preferences, and scan history buffers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: User details card & preferences */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Main profile card */}
          <div className="glass p-6 rounded-2xl border border-white/5 bg-bg-card flex flex-col sm:flex-row items-center gap-6">
            <img 
              src={userProfile?.profileImage || 'https://api.dicebear.com/7.x/bottts/svg?seed=mock'} 
              alt="Avatar" 
              className="w-20 h-20 rounded-2xl border border-white/10 bg-white/5 shrink-0"
            />
            
            <div className="flex-1 flex flex-col gap-2 min-w-0 w-full text-center sm:text-left">
              {isEditingName ? (
                <form onSubmit={handleUpdateNameSubmit} className="flex gap-2 max-w-sm self-center sm:self-start">
                  <input
                    type="text"
                    value={nameVal}
                    onChange={(e) => setNameVal(e.target.value)}
                    disabled={updating}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-brand-purple"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-lg bg-brand-purple text-white flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Save className="w-4.5 h-4.5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-center sm:justify-start gap-2.5">
                  <h3 className="font-display font-extrabold text-lg text-slate-100 truncate">
                    {userProfile?.name || 'Gamer ID'}
                  </h3>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="p-1 rounded text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-1 text-xs text-slate-400">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="truncate">{userProfile?.email}</span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-2 mt-0.5">
                  <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="capitalize">Auth Provider: {userProfile?.loginProvider || 'email'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences box */}
          <div className="glass p-6 rounded-2xl border border-white/5 bg-bg-card flex flex-col gap-5">
            <h4 className="font-display font-bold text-sm text-slate-200 uppercase tracking-wider border-b border-white/5 pb-2">
              System Preferences
            </h4>

            {/* Currency settings */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-slate-400">
                  <Globe className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-100 block">Baseline Currency</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">System-wide exchange pricing</span>
                </div>
              </div>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-bg-dark border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="INR">INR (₹) Indian Rupee</option>
                <option value="USD">USD ($) US Dollar</option>
                <option value="GBP">GBP (£) British Pound</option>
              </select>
            </div>

            {/* Alert push settings */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-slate-400">
                  <Bell className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-100 block">Notification Signals</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Push alert signals on target matches</span>
                </div>
              </div>
              <button
                onClick={() => setAlertsEnabled(!alertsEnabled)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  alertsEnabled 
                    ? 'bg-green-500/10 border border-green-500/20 text-green-400' 
                    : 'bg-white/5 border border-white/5 text-slate-500'
                }`}
              >
                {alertsEnabled ? 'Active' : 'Disabled'}
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Search history clear & logout */}
        <div className="flex flex-col gap-6">
          
          {/* History list box */}
          <div className="glass p-5 rounded-2xl border border-white/5 bg-bg-card flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h4 className="font-display font-bold text-xs text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <History className="w-4 h-4 text-slate-400" />
                Scan History Logs
              </h4>
              
              {historyList.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="text-[10px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                  title="Clear history"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2.5 max-h-56 overflow-y-auto pr-1">
              {historyList.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs italic">
                  Search log empty.
                </div>
              ) : (
                historyList.map((hist, idx) => (
                  <div
                    key={idx}
                    onClick={() => navigate(`/game/${hist.gameId}?title=${encodeURIComponent(hist.gameName)}`)}
                    className="glass p-2.5 rounded-xl border border-white/5 flex items-center justify-between hover:border-brand-purple/20 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {hist.imageUrl ? (
                        <img 
                          src={hist.imageUrl} 
                          alt={hist.gameName} 
                          className="w-8 h-8 rounded-lg object-cover border border-white/5 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                          <Gamepad2 className="w-4 h-4 text-slate-600" />
                        </div>
                      )}
                      <span className="text-xs text-slate-200 truncate font-semibold">{hist.gameName}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Switch Google Account button (only for Google users) */}
          {userProfile?.loginProvider === 'google' && (
            <button
              onClick={switchGoogleAccount}
              className="w-full py-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Switch Google Account
            </button>
          )}

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="w-full py-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5" />
            Terminate Session (Logout)
          </button>

        </div>

      </div>
    </div>
  );
};
export default ProfilePage;
