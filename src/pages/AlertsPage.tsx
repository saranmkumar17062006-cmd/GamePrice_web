import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Trash2, 
  ToggleLeft, 
  ToggleRight, 
  TrendingDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../firebase/config';
import { collection, getDocs, doc, deleteDoc, updateDoc, query, orderBy } from 'firebase/firestore';

interface PriceAlert {
  alertId: string;
  gameId: string;
  gameName: string;
  targetPrice: number;
  currentPrice: number;
  platform: string;
  alertEnabled: boolean;
  createdAt: number;
  lastTriggeredAt: number;
}

interface AlertLog {
  logId: string;
  gameId: string;
  gameName: string;
  oldPrice: number;
  newPrice: number;
  platform: string;
  message: string;
  triggeredAt: number;
}

export const AlertsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [logs, setLogs] = useState<AlertLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (db) {
        // Fetch active alerts
        const alertSnap = await getDocs(collection(db, 'users', user.uid, 'price_alerts'));
        const alertList = alertSnap.docs.map(doc => doc.data() as PriceAlert);
        setAlerts(alertList);

        // Fetch logs sorted by time
        const logSnap = await getDocs(
          query(collection(db, 'users', user.uid, 'alert_logs'), orderBy('triggeredAt', 'desc'))
        );
        const logList = logSnap.docs.map(doc => doc.data() as AlertLog);
        setLogs(logList);
      } else {
        // Load local fallback
        const localAlerts = JSON.parse(localStorage.getItem(`gameprice_alerts_${user.uid}`) || '[]');
        setAlerts(localAlerts);
        
        // Mock Logs if empty
        const localLogs = JSON.parse(localStorage.getItem(`gameprice_logs_${user.uid}`) || '[]');
        if (localLogs.length === 0 && localAlerts.length > 0) {
          const mockLog: AlertLog = {
            logId: 'mock-log-1',
            gameId: localAlerts[0].gameId,
            gameName: localAlerts[0].gameName,
            oldPrice: localAlerts[0].currentPrice * 1.1,
            newPrice: localAlerts[0].currentPrice,
            platform: localAlerts[0].platform,
            message: `🔔 Deal Drop alert triggered: ${localAlerts[0].gameName} dropped to ₹${localAlerts[0].currentPrice} on ${localAlerts[0].platform}!`,
            triggeredAt: Date.now() - 3600000 * 3
          };
          setLogs([mockLog]);
        } else {
          setLogs(localLogs);
        }
      }
    } catch (err) {
      console.error('Failed to sync alerts list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleToggleActive = async (alertId: string, currentStatus: boolean, title: string) => {
    if (!user) return;
    const newStatus = !currentStatus;
    try {
      if (db) {
        const docRef = doc(db, 'users', user.uid, 'price_alerts', alertId);
        await updateDoc(docRef, { alertEnabled: newStatus });
      } else {
        const localKey = `gameprice_alerts_${user.uid}`;
        const localAlerts = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = localAlerts.map((a: any) => 
          a.alertId === alertId ? { ...a, alertEnabled: newStatus } : a
        );
        localStorage.setItem(localKey, JSON.stringify(updated));
      }

      setAlerts(prev => prev.map(a => 
        a.alertId === alertId ? { ...a, alertEnabled: newStatus } : a
      ));

      showToast(
        newStatus ? `Alert reactivated for ${title}` : `Alert disabled for ${title}`,
        newStatus ? 'success' : 'info'
      );
    } catch (err) {
      console.error(err);
      showToast('Error modifying alert state', 'error');
    }
  };

  const handleDeleteAlert = async (alertId: string, title: string) => {
    if (!user) return;
    try {
      if (db) {
        await deleteDoc(doc(db, 'users', user.uid, 'price_alerts', alertId));
      } else {
        const localKey = `gameprice_alerts_${user.uid}`;
        const localAlerts = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = localAlerts.filter((a: any) => a.alertId !== alertId);
        localStorage.setItem(localKey, JSON.stringify(updated));
      }

      setAlerts(prev => prev.filter(a => a.alertId !== alertId));
      showToast(`Deleted price alert for ${title}`, 'info');
    } catch (err) {
      console.error(err);
      showToast('Failed to delete alert', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full select-none pb-12">
      <div>
        <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100 flex items-center gap-2">
          <Bell className="w-6 h-6 text-brand-purple animate-swing" />
          Price Alerts Console
        </h2>
        <p className="text-slate-400 text-xs mt-1">Configure drop triggers and review chronological notification signal logs.</p>
      </div>

      {/* Grid Layout: Active alerts vs Trigger Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Threshold Monitors */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-sm text-slate-200 uppercase tracking-widest pl-1">Active Monitors</h3>

          {loading ? (
            <div className="flex flex-col gap-3">
              {[1, 2].map(i => <div key={i} className="animate-pulse bg-slate-800 h-16 rounded-xl" />)}
            </div>
          ) : alerts.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center text-slate-500 text-xs border border-white/5">
              No active price threshold monitors set. Go to game details to configure.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {alerts.map((alert) => (
                <div 
                  key={alert.alertId}
                  className={`glass p-4 rounded-xl border flex items-center justify-between transition-all bg-bg-card ${
                    alert.alertEnabled ? 'border-brand-purple/20' : 'border-white/5 opacity-60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span 
                      onClick={() => navigate(`/game/${alert.gameId}?title=${encodeURIComponent(alert.gameName)}`)}
                      className="font-display font-bold text-sm text-slate-200 truncate hover:text-brand-purple cursor-pointer transition-colors block"
                    >
                      {alert.gameName}
                    </span>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 mt-1">
                      <span>Store: <strong className="text-slate-400">{alert.platform}</strong></span>
                      <span>•</span>
                      <span>Target Price: <strong className="text-green-400 font-bold">₹{alert.targetPrice}</strong></span>
                      <span>•</span>
                      <span>Current Price: <strong className="text-slate-400">₹{alert.currentPrice}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 select-none pl-4">
                    {/* Toggle */}
                    <button
                      onClick={() => handleToggleActive(alert.alertId, alert.alertEnabled, alert.gameName)}
                      className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                      title={alert.alertEnabled ? 'Disable alert' : 'Enable alert'}
                    >
                      {alert.alertEnabled ? (
                        <ToggleRight className="w-8 h-8 text-brand-purple" />
                      ) : (
                        <ToggleLeft className="w-8 h-8 text-slate-600" />
                      )}
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteAlert(alert.alertId, alert.gameName)}
                      className="p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all cursor-pointer"
                      title="Delete alert"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Signal Trigger Logs */}
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-sm text-slate-200 uppercase tracking-widest pl-1">Notification Logs</h3>

          {loading ? (
            <div className="animate-pulse bg-slate-800 h-64 rounded-2xl" />
          ) : logs.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center text-slate-500 text-xs italic border border-white/5">
              No alert logs triggered yet.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {logs.map((log) => (
                <div 
                  key={log.logId}
                  className="glass p-4 rounded-xl border border-white/5 flex gap-3 text-xs bg-bg-card hover:border-brand-blue/20 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 flex items-center justify-center shrink-0 mt-0.5">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-200 leading-relaxed">{log.message}</p>
                    <div className="flex justify-between items-center mt-2 text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                      <span>Store: {log.platform}</span>
                      <span>{new Date(log.triggeredAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
export default AlertsPage;
