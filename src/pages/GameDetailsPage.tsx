import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Star, 
  Heart, 
  Bell, 
  ExternalLink, 
  Gamepad2, 
  Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ApiService } from '../services/api';
import type { StorePriceModel, PriceDetailsResponse } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { GameDetailsSkeleton } from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../firebase/config';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

export const GameDetailsPage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const [searchParams] = useSearchParams();
  const gameTitle = searchParams.get('title') || 'Mock Game';

  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [gameDetails, setGameDetails] = useState<any>(null);
  const [pricing, setPricing] = useState<PriceDetailsResponse | null>(null);
  
  // Interactive UI states
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [alertEnabled, setAlertEnabled] = useState(false);
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [targetPrice, setTargetPrice] = useState<number>(1000);
  const [submittingAlert, setSubmittingAlert] = useState(false);

  useEffect(() => {
    const fetchAllDetails = async () => {
      if (!gameId) return;
      setLoading(true);
      try {
        // Fetch Details & Pricing in parallel
        const [detailsResp, pricingResp] = await Promise.all([
          ApiService.getGameDetails(gameId),
          ApiService.getGamePrices(gameId, gameTitle)
        ]);

        setGameDetails(detailsResp);
        setPricing(pricingResp);

        // Prefill default target price to 10% lower than cheapest price
        const cheapestItem = pricingResp.prices.find(p => p.isCheapest);
        if (cheapestItem) {
          const numericCheapest = parseFloat(cheapestItem.price.replace('₹', '').replace(',', '')) || 1500;
          setTargetPrice(Math.round(numericCheapest * 0.9));
        }

        // Fetch User's local Firestore status
        if (user) {
          if (db) {
            // Check wishlist
            const wishDocRef = doc(db, 'users', user.uid, 'wishlist', gameId);
            const wishSnap = await getDoc(wishDocRef);
            setIsWishlisted(wishSnap.exists());

            // Check price alert
            const alertDocRef = doc(db, 'users', user.uid, 'price_alerts', gameId);
            const alertSnap = await getDoc(alertDocRef);
            if (alertSnap.exists()) {
              setAlertEnabled(true);
              setTargetPrice(alertSnap.data().targetPrice);
            }
          } else {
            // LocalStorage backups
            const localWish = JSON.parse(localStorage.getItem(`gameprice_wishlist_${user.uid}`) || '[]');
            setIsWishlisted(localWish.some((item: any) => item.gameId === gameId));

            const localAlerts = JSON.parse(localStorage.getItem(`gameprice_alerts_${user.uid}`) || '[]');
            const foundAlert = localAlerts.find((item: any) => item.gameId === gameId);
            if (foundAlert) {
              setAlertEnabled(foundAlert.alertEnabled);
              setTargetPrice(foundAlert.targetPrice);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load game details:', err);
        showToast('Error syncing game details from server', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAllDetails();
  }, [gameId, user, gameTitle]);

  const handleToggleWishlist = async () => {
    if (!user || !gameId || !gameDetails) {
      showToast('You must be signed in to modify your wishlist', 'warning');
      return;
    }

    const cheapestItem = pricing?.prices.find(p => p.isCheapest);
    const wishlistItem = {
      gameId: gameId,
      gameName: gameDetails.name || gameTitle,
      imageUrl: gameDetails.background_image || 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
      currentLowestPrice: cheapestItem?.price || 'Check Stores',
      cheapestPlatform: cheapestItem?.storeName || 'Steam',
      addedAt: Date.now(),
      alertEnabled: alertEnabled
    };

    try {
      if (db) {
        const docRef = doc(db, 'users', user.uid, 'wishlist', gameId);
        if (isWishlisted) {
          await deleteDoc(docRef);
          setIsWishlisted(false);
          showToast('Removed from Wishlist', 'info');
        } else {
          await setDoc(docRef, wishlistItem);
          setIsWishlisted(true);
          showToast('Added to Wishlist!', 'success');
        }
      } else {
        // Offline LocalStorage
        const localKey = `gameprice_wishlist_${user.uid}`;
        const localWish = JSON.parse(localStorage.getItem(localKey) || '[]');
        let updated;
        if (isWishlisted) {
          updated = localWish.filter((item: any) => item.gameId !== gameId);
          setIsWishlisted(false);
          showToast('Removed from Wishlist (Demo)', 'info');
        } else {
          updated = [...localWish, wishlistItem];
          setIsWishlisted(true);
          showToast('Added to Wishlist (Demo)!', 'success');
        }
        localStorage.setItem(localKey, JSON.stringify(updated));
      }
    } catch (err) {
      console.error(err);
      showToast('Wishlist write error', 'error');
    }
  };

  const handleCreatePriceAlert = async () => {
    if (!user || !gameId || !gameDetails) return;
    setSubmittingAlert(true);
    
    const cheapestItem = pricing?.prices.find(p => p.isCheapest);
    const currentNum = cheapestItem ? parseFloat(cheapestItem.price.replace('₹', '').replace(',', '')) : 2499;

    const alertItem = {
      alertId: gameId,
      gameId: gameId,
      gameName: gameDetails.name || gameTitle,
      targetPrice: targetPrice,
      currentPrice: currentNum,
      platform: cheapestItem?.storeName || 'Steam',
      alertEnabled: true,
      createdAt: Date.now(),
      lastTriggeredAt: 0
    };

    try {
      // 1. Sync price alerts collection
      if (db) {
        const docRef = doc(db, 'users', user.uid, 'price_alerts', gameId);
        await setDoc(docRef, alertItem);

        // 2. Register alert in SQL DB if backend connected
        if (ApiService.checkConnectionStatus()) {
          await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/v1/alerts/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              game_id: gameId,
              title: gameDetails.name || gameTitle,
              target_price: targetPrice,
              imageUrl: gameDetails.background_image || '',
              platforms: cheapestItem?.storeName || 'Steam',
              frequency: 'Instant'
            })
          });
        }
      } else {
        // Save local
        const localKey = `gameprice_alerts_${user.uid}`;
        const localAlerts = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = [alertItem, ...localAlerts.filter((a: any) => a.gameId !== gameId)];
        localStorage.setItem(localKey, JSON.stringify(updated));
      }

      setAlertEnabled(true);
      setShowAlertDialog(false);
      showToast(`Alert set successfully for ₹${targetPrice}!`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to set target price alert', 'error');
    } finally {
      setSubmittingAlert(false);
    }
  };

  const handleDisablePriceAlert = async () => {
    if (!user || !gameId) return;
    try {
      if (db) {
        const docRef = doc(db, 'users', user.uid, 'price_alerts', gameId);
        await deleteDoc(docRef);
      } else {
        const localKey = `gameprice_alerts_${user.uid}`;
        const localAlerts = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = localAlerts.filter((a: any) => a.gameId !== gameId);
        localStorage.setItem(localKey, JSON.stringify(updated));
      }
      setAlertEnabled(false);
      showToast('Price Alert disabled', 'info');
    } catch (err) {
      console.error(err);
      showToast('Failed to disable price alert', 'error');
    }
  };

  if (loading) {
    return <GameDetailsSkeleton />;
  }

  if (!gameDetails) {
    return (
      <div className="glass rounded-2xl p-12 text-center text-slate-400">
        Game record not loaded. Navigate back and try again.
      </div>
    );
  }

  const cheapestPrice = pricing?.prices.find(p => p.isCheapest);

  return (
    <div className="flex flex-col gap-6 w-full select-none pb-12">
      {/* Back Header */}
      <button 
        onClick={() => navigate(-1)}
        className="self-start inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Catalog
      </button>

      {/* Hero Display Card */}
      <GlassCard hoverGlow={false} className="border-white/5 p-6 flex flex-col md:flex-row gap-6 relative overflow-hidden">
        {/* Glow color based on cheapest availability */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-brand-purple/5 blur-[120px] pointer-events-none" />
        
        <img 
          src={gameDetails.background_image || 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg'} 
          alt={gameDetails.name} 
          className="w-full md:w-80 h-48 md:h-64 rounded-2xl object-cover border border-white/10 shadow-lg shadow-black/60 shrink-0"
        />

        <div className="flex flex-col gap-3 justify-center min-w-0 flex-1">
          <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100 leading-tight">
            {gameDetails.name}
          </h2>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="text-yellow-400 font-extrabold flex items-center gap-0.5">
              <Star className="w-4 h-4 fill-current" />
              {gameDetails.rating ? gameDetails.rating.toFixed(1) : '4.6'} Rating
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400 font-medium">Released: {gameDetails.released || '2023'}</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400 font-medium truncate">
              {gameDetails.genres?.map((g: any) => g.name).join(', ') || 'Action, Adventure'}
            </span>
          </div>

          <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 md:line-clamp-4 mt-1">
            {gameDetails.description_raw || gameDetails.description || 'No detailed log summary is currently cached for this catalog entry.'}
          </p>

          <div className="flex flex-wrap gap-2 mt-2">
            {gameDetails.platforms?.slice(0, 4).map((p: any, idx: number) => (
              <span key={idx} className="px-2.5 py-1 rounded bg-white/5 border border-white/5 text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                {p.platform?.name || p}
              </span>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Main Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Comparison Column */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
            <Gamepad2 className="w-5 h-5 text-brand-purple" />
            Storefront Price Comparisons
          </h3>

          <div className="flex flex-col gap-3">
            {pricing?.prices.map((store: StorePriceModel, idx: number) => (
              <div 
                key={idx}
                className={`glass p-4 rounded-xl border flex items-center justify-between transition-all ${
                  store.isCheapest 
                    ? 'border-green-500/30 bg-green-500/5 shadow-md shadow-green-500/5' 
                    : 'border-white/5 bg-bg-card'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 ${
                    store.isCheapest ? 'text-green-400' : 'text-slate-400'
                  }`}>
                    <Gamepad2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                      {store.storeName}
                      {store.isCheapest && (
                        <span className="px-1.5 py-0.5 rounded bg-green-500/10 border border-green-500/20 text-[8px] text-green-400 font-extrabold uppercase tracking-widest">
                          Cheapest
                        </span>
                      )}
                    </span>
                    <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">{store.saleExpiryDate || 'Ongoing'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-xs text-slate-500 line-through block font-medium">
                      {store.originalPrice}
                    </span>
                    <span className="text-sm font-extrabold text-slate-100 block">
                      {store.price}
                    </span>
                  </div>
                  
                  <a 
                    href={store.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      store.isCheapest 
                        ? 'bg-green-500 text-white hover:bg-green-600' 
                        : 'bg-white/5 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    Open Deal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Wishlist & Alert Sidebar Actions */}
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
            <Sparkles className="w-5 h-5 text-brand-blue" />
            Control Actions
          </h3>

          <div className="glass p-5 rounded-2xl border border-white/5 flex flex-col gap-3.5 bg-bg-card">
            
            {/* Forecast details redirect */}
            <button
              onClick={() => {
                const numPrice = cheapestPrice 
                  ? cheapestPrice.price.replace('₹', '').replace(',', '').trim() 
                  : '2499';
                navigate(`/forecast/${gameId}/${encodeURIComponent(gameDetails.name || gameTitle)}/${numPrice}`);
              }}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-blue text-white font-semibold text-xs flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-brand-purple/20 transition-all duration-300 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Analyze AI Price Forecast
            </button>

            {/* Wishlist toggle */}
            <button
              onClick={handleToggleWishlist}
              className={`w-full py-3 rounded-xl font-semibold text-xs border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isWishlisted 
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20' 
                  : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-400' : 'text-slate-400'}`} />
              {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
            </button>

            {/* Price Alert setting */}
            {alertEnabled ? (
              <div className="flex flex-col gap-2 p-3 rounded-xl border border-green-500/20 bg-green-500/5 mt-1 select-none">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-green-400 font-bold uppercase tracking-wider">Price Alert Active</span>
                  <span className="text-xs text-slate-200 font-extrabold">₹{targetPrice}</span>
                </div>
                <button
                  onClick={handleDisablePriceAlert}
                  className="w-full py-2 mt-1 rounded-lg bg-white/5 hover:bg-red-500/10 hover:text-red-400 border border-white/5 text-[10px] font-bold text-slate-400 transition-all cursor-pointer"
                >
                  Disable Alert Trigger
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAlertDialog(true)}
                className="w-full py-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bell className="w-4 h-4 text-slate-400" />
                Configure Price Alert
              </button>
            )}
          </div>
        </div>

      </div>

      {/* --- PRICE ALERT DIALOG MODAL --- */}
      {showAlertDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass max-w-sm w-full p-6 rounded-2xl border border-white/10 flex flex-col gap-5 bg-bg-dark shadow-2xl relative"
          >
            <div>
              <h3 className="font-display font-extrabold text-base text-slate-100 flex items-center gap-2">
                <Bell className="w-5 h-5 text-brand-purple" />
                Set Target Price Alert
              </h3>
              <p className="text-[10px] text-slate-400 mt-1">Specify your target price and receive instant drop triggers.</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Target Threshold</span>
                <span className="text-sm font-extrabold text-brand-purple">₹{targetPrice}</span>
              </div>
              <input 
                type="number" 
                value={targetPrice}
                onChange={(e) => setTargetPrice(parseInt(e.target.value) || 0)}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple text-slate-200"
              />
            </div>

            <div className="flex gap-3 mt-2">
              <button
                onClick={() => setShowAlertDialog(false)}
                className="flex-1 py-2.5 rounded-xl border border-white/5 bg-white/5 text-xs text-slate-400 font-semibold hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePriceAlert}
                disabled={submittingAlert}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-purple-dark text-white text-xs font-semibold hover:shadow-lg hover:shadow-brand-purple/20 cursor-pointer"
              >
                {submittingAlert ? 'Activating...' : 'Enable Alert'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
export default GameDetailsPage;
