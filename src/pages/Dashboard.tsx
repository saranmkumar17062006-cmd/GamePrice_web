import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Flame, 
  TrendingDown, 
  History, 
  Sparkles, 
  ArrowRight,
  Gamepad2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiService, type GameModel } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { GameCardSkeleton } from '../components/LoadingSkeleton';
import { db } from '../firebase/config';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

export const Dashboard: React.FC = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [trending, setTrending] = useState<GameModel[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Fetch trending
        const trendingList = await ApiService.getTrendingGames();
        setTrending(trendingList);

        // Fetch search history from Firestore or LocalStorage
        if (user) {
          if (db) {
            const historyRef = collection(db, 'users', user.uid, 'search_history');
            const q = query(historyRef, orderBy('searchedAt', 'desc'), limit(4));
            const querySnap = await getDocs(q);
            const historyList = querySnap.docs.map(doc => doc.data());
            setHistory(historyList);
          } else {
            // Offline localStorage
            const localHist = JSON.parse(localStorage.getItem(`gameprice_history_${user.uid}`) || '[]');
            setHistory(localHist.slice(0, 4));
          }
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Filter out games that have discounts for the "Biggest Discounts" widget
  const discountedGames = [...trending]
    .filter(g => parseInt(g.discount) > 0)
    .sort((a, b) => parseInt(b.discount) - parseInt(a.discount));

  return (
    <div className="flex flex-col gap-8 w-full select-none pb-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100 flex items-center gap-2">
            Welcome back, <span className="bg-gradient-to-r from-brand-purple to-brand-blue bg-clip-text text-transparent">{userProfile?.name || 'Gamer'}</span>
          </h2>
          <p className="text-slate-400 text-xs mt-1">Scan storefront database clusters for active game deals and forecast data.</p>
        </div>
      </div>

      {/* Global Console Search Bar */}
      <GlassCard glowColor="purple" hoverGlow={false} className="p-4 border-white/10">
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search database for any game (e.g. Elden Ring, GTA V, Witcher)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all placeholder:text-slate-500"
            />
          </div>
          <button
            type="submit"
            className="px-6 rounded-xl bg-gradient-to-r from-brand-purple to-brand-purple-dark text-white text-sm font-semibold hover:shadow-lg hover:shadow-brand-purple/25 transition-all duration-300 shrink-0 cursor-pointer"
          >
            Execute Scan
          </button>
        </form>
      </GlassCard>

      {/* Main Grid: Left is Deals, Right is Sidebar Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Trending Deals & Biggest Discounts */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Trending Deals */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
                <Flame className="w-5 h-5 text-red-500 animate-pulse" />
                Trending Games
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loading ? (
                [1, 2, 3, 4].map(i => <GameCardSkeleton key={i} />)
              ) : trending.length === 0 ? (
                <div className="col-span-2 text-center p-8 glass rounded-2xl border border-white/5 text-slate-400 text-xs">
                  No trending games loaded.
                </div>
              ) : (
                trending.slice(0, 4).map((game) => (
                  <GlassCard 
                    key={game.id} 
                    onClick={() => navigate(`/game/${game.id}?title=${encodeURIComponent(game.title)}`)}
                    className="p-3 border-white/5 flex flex-col gap-3 h-full group"
                  >
                    <div className="relative aspect-video rounded-xl overflow-hidden border border-white/5">
                      <img 
                        src={game.imageUrl} 
                        alt={game.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {parseInt(game.discount) > 0 && (
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-green-500 font-display font-extrabold text-[10px] text-white">
                          -{game.discount}% OFF
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-1 px-1">
                      <h4 className="font-display font-bold text-sm text-slate-200 truncate group-hover:text-brand-purple transition-colors">
                        {game.title}
                      </h4>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[10px] font-bold text-slate-500">EST. LOWEST PRICE</span>
                        <span className="text-sm font-extrabold text-green-400">
                          {game.price.startsWith('₹') ? game.price : `₹${game.price}`}
                        </span>
                      </div>
                    </div>
                  </GlassCard>
                ))
              )}
            </div>
          </div>

          {/* Biggest Discounts Section */}
          <div className="flex flex-col gap-4">
            <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
              <TrendingDown className="w-5 h-5 text-green-500" />
              Top Active Discounts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loading ? (
                [1, 2].map(i => <GameCardSkeleton key={i} />)
              ) : discountedGames.length === 0 ? (
                <div className="col-span-2 text-center p-8 glass rounded-2xl border border-white/5 text-slate-400 text-xs">
                  No active store discounts found.
                </div>
              ) : (
                discountedGames.slice(0, 2).map((game) => (
                  <div 
                    key={game.id}
                    onClick={() => navigate(`/game/${game.id}?title=${encodeURIComponent(game.title)}`)}
                    className="glass rounded-2xl p-4 border border-white/5 flex gap-4 hover:border-brand-blue/30 cursor-pointer transition-all hover:-translate-y-1"
                  >
                    <img 
                      src={game.imageUrl} 
                      alt={game.title} 
                      className="w-20 h-20 rounded-xl object-cover border border-white/5 shrink-0"
                    />
                    <div className="flex flex-col justify-center gap-1.5 min-w-0">
                      <h4 className="font-display font-bold text-sm text-slate-200 truncate">{game.title}</h4>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 text-[10px] font-extrabold">
                          -{game.discount}%
                        </span>
                        <span className="text-xs font-bold text-green-400">
                          {game.price.startsWith('₹') ? game.price : `₹${game.price}`}
                        </span>
                      </div>
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">High prediction confidence</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: AI Forecast Feed & Search History */}
        <div className="flex flex-col gap-8">
          
          {/* AI Insights & Recommendation Widget */}
          <div className="flex flex-col gap-4">
            <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
              <Sparkles className="w-5 h-5 text-brand-purple" />
              AI Intel Recommendation
            </h3>
            
            <GlassCard glowColor="purple" hoverGlow={false} className="border-brand-purple/20 p-5 flex flex-col gap-4 bg-brand-purple/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-purple/10 flex items-center justify-center border border-brand-purple/20 shrink-0">
                  <Sparkles className="w-4.5 h-4.5 text-brand-purple" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-xs text-slate-100">Steam Summer Sale Pending</h4>
                  <p className="text-[9px] text-brand-purple font-semibold">ESTIMATED: JUNE 25</p>
                </div>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Analysis logs identify upcoming seasonal discounts. Highly recommend waited patterns on AAA titles such as <span className="text-slate-200 font-bold">Elden Ring</span> and <span className="text-slate-200 font-bold">Cyberpunk 2077</span>. Delay purchase lists to maximize budget savings of 25-35%.
              </p>
              <button 
                onClick={() => navigate('/insights')}
                className="w-full mt-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 font-semibold text-xs text-brand-purple flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                Ask Chatbot
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </GlassCard>
          </div>

          {/* Search History Widget */}
          <div className="flex flex-col gap-4">
            <h3 className="font-display font-extrabold text-lg flex items-center gap-2 text-slate-100">
              <History className="w-5 h-5 text-slate-400" />
              Scan Log History
            </h3>

            <div className="flex flex-col gap-3">
              {loading ? (
                [1, 2].map(i => <div key={i} className="animate-pulse bg-slate-800 h-14 rounded-xl" />)
              ) : history.length === 0 ? (
                <div className="text-center p-6 glass rounded-xl border border-white/5 text-slate-500 text-xs italic">
                  No scan histories saved.
                </div>
              ) : (
                history.map((hist, idx) => (
                  <div
                    key={idx}
                    onClick={() => navigate(`/game/${hist.gameId}?title=${encodeURIComponent(hist.gameName)}`)}
                    className="glass rounded-xl p-3 border border-white/5 flex items-center justify-between hover:border-brand-purple/25 cursor-pointer transition-all hover:translate-x-1"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {hist.imageUrl ? (
                        <img 
                          src={hist.imageUrl} 
                          alt={hist.gameName} 
                          className="w-9 h-9 rounded-lg object-cover border border-white/5 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                          <Gamepad2 className="w-5 h-5 text-slate-600" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="font-display font-bold text-xs text-slate-200 truncate">{hist.gameName}</h4>
                        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block mt-0.5">
                          {new Date(hist.searchedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {hist.lowestPrice && (
                      <span className="text-xs font-extrabold text-green-400 shrink-0 pl-2">
                        {hist.lowestPrice.startsWith('₹') ? hist.lowestPrice : `₹${hist.lowestPrice}`}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
export default Dashboard;
