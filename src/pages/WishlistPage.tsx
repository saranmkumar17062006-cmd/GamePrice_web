import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Trash2, 
  Bell, 
  BellOff, 
  Eye, 
  PlusCircle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../firebase/config';
import { collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';

interface WishlistItem {
  gameId: string;
  gameName: string;
  imageUrl: string;
  currentLowestPrice: string;
  cheapestPlatform: string;
  addedAt: number;
  alertEnabled: boolean;
}

export const WishlistPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (db) {
        const querySnapshot = await getDocs(collection(db, 'users', user.uid, 'wishlist'));
        const list = querySnapshot.docs.map(doc => doc.data() as WishlistItem);
        setWishlist(list);
      } else {
        const localWish = JSON.parse(localStorage.getItem(`gameprice_wishlist_${user.uid}`) || '[]');
        setWishlist(localWish);
      }
    } catch (err) {
      console.error('Failed to load wishlist:', err);
      showToast('Error fetching wishlist from server', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleRemove = async (gameId: string, title: string) => {
    if (!user) return;
    try {
      if (db) {
        await deleteDoc(doc(db, 'users', user.uid, 'wishlist', gameId));
      } else {
        const localKey = `gameprice_wishlist_${user.uid}`;
        const localWish = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = localWish.filter((item: { gameId: string }) => item.gameId !== gameId);
        localStorage.setItem(localKey, JSON.stringify(updated));
      }
      setWishlist(prev => prev.filter(item => item.gameId !== gameId));
      showToast(`Removed ${title} from wishlist`, 'info');
    } catch (err) {
      console.error(err);
      showToast('Failed to remove item', 'error');
    }
  };

  const handleToggleAlert = async (gameId: string, currentStatus: boolean, title: string) => {
    if (!user) return;
    const newStatus = !currentStatus;
    try {
      if (db) {
        const docRef = doc(db, 'users', user.uid, 'wishlist', gameId);
        await updateDoc(docRef, { alertEnabled: newStatus });
      } else {
        const localKey = `gameprice_wishlist_${user.uid}`;
        const localWish = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = localWish.map((item: { gameId: string; alertEnabled: boolean }) => 
          item.gameId === gameId ? { ...item, alertEnabled: newStatus } : item
        );
        localStorage.setItem(localKey, JSON.stringify(updated));
      }

      setWishlist(prev => prev.map(item => 
        item.gameId === gameId ? { ...item, alertEnabled: newStatus } : item
      ));

      showToast(
        newStatus ? `Price alerts active for ${title}!` : `Price alerts disabled for ${title}`,
        newStatus ? 'success' : 'info'
      );
    } catch (err) {
      console.error(err);
      showToast('Failed to update alert state', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full select-none pb-12">
      <div>
        <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100 flex items-center gap-2">
          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
          My Wishlist
        </h2>
        <p className="text-slate-400 text-xs mt-1">Manage saved game trackers and toggle custom notification alert vectors.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="animate-pulse bg-slate-800 h-24 rounded-2xl" />
          ))}
        </div>
      ) : wishlist.length === 0 ? (
        <div className="glass rounded-2xl p-16 border border-white/5 flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
            <Heart className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-200">Wishlist empty</h3>
            <p className="text-slate-500 text-xs mt-1">Initiate database scan to add tracks onto your library list.</p>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-blue text-white text-xs font-semibold flex items-center gap-1.5 hover:shadow-lg hover:shadow-brand-purple/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Explore Storefront Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wishlist.map((item) => (
            <div 
              key={item.gameId}
              className="glass p-4 rounded-2xl border border-white/5 flex gap-4 hover:border-brand-purple/20 transition-all group relative overflow-hidden bg-bg-card"
            >
              <img 
                src={item.imageUrl} 
                alt={item.gameName} 
                className="w-20 h-20 rounded-xl object-cover border border-white/5 shrink-0"
              />
              
              <div className="flex flex-col justify-center gap-1 min-w-0 flex-1 pr-16">
                <h4 className="font-display font-bold text-sm text-slate-200 truncate">{item.gameName}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-[8px] text-slate-400 font-bold uppercase tracking-wider">
                    {item.cheapestPlatform}
                  </span>
                  <span className="text-xs font-extrabold text-green-400">{item.currentLowestPrice}</span>
                </div>
                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block mt-1">
                  Added: {new Date(item.addedAt).toLocaleDateString()}
                </span>
              </div>

              {/* Float Control Actions */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 select-none">
                <button
                  onClick={() => handleToggleAlert(item.gameId, item.alertEnabled, item.gameName)}
                  className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                    item.alertEnabled 
                      ? 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20' 
                      : 'bg-white/5 border-white/5 text-slate-500 hover:text-slate-300'
                  }`}
                  title={item.alertEnabled ? 'Disable alerts' : 'Enable alerts'}
                >
                  {item.alertEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                </button>
                
                <button
                  onClick={() => navigate(`/game/${item.gameId}?title=${encodeURIComponent(item.gameName)}`)}
                  className="p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-brand-purple hover:border-brand-purple/20 transition-all cursor-pointer"
                  title="View details"
                >
                  <Eye className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleRemove(item.gameId, item.gameName)}
                  className="p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all cursor-pointer"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default WishlistPage;
