import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Gamepad2, Star, Eye } from 'lucide-react';
import { ApiService } from '../services/api';
import type { GameModel } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { GameCardSkeleton } from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { doc, setDoc } from 'firebase/firestore';

// Suggested keywords list for autocomplete trigger
const popularKeywords = [
  'Elden Ring',
  'Cyberpunk 2077',
  'Starfield',
  'GTA V',
  'Red Dead Redemption 2',
  'The Witcher 3',
  'Baldur\'s Gate 3',
  'Helldivers 2',
  'Ghost of Tsushima',
  'Sekiro'
];

export const SearchPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [queryVal, setQueryVal] = useState(initialQuery);
  const [results, setResults] = useState<GameModel[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Advanced Filters
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('default'); // 'default', 'price-low', 'price-high', 'discount'

  const suggestionRef = useRef<HTMLDivElement>(null);

  const executeSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setShowSuggestions(false);
    try {
      const list = await ApiService.searchGames(searchTerm);
      setResults(list);
    } catch (err) {
      console.error('Failed to query database:', err);
    } finally {
      setLoading(false);
    }
  };

  // Close suggestions if clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync with URL query param
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQueryVal(q);
      executeSearch(q);
    } else if (initialQuery) {
      executeSearch(initialQuery);
    }
  }, [searchParams]);

  // Handle autocomplete matching
  useEffect(() => {
    if (queryVal.trim().length > 1) {
      const q = queryVal.toLowerCase();
      const matched = popularKeywords.filter(k => k.toLowerCase().includes(q));
      setSuggestions(matched);
    } else {
      setSuggestions([]);
    }
  }, [queryVal]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (queryVal.trim()) {
      navigate(`/search?q=${encodeURIComponent(queryVal.trim())}`);
      executeSearch(queryVal.trim());
    }
  };

  const handleSuggestionClick = (keyword: string) => {
    setQueryVal(keyword);
    navigate(`/search?q=${encodeURIComponent(keyword)}`);
    executeSearch(keyword);
  };

  // Log Search History to Firestore / LocalStorage on game click
  const handleGameClick = async (game: GameModel) => {
    if (user) {
      const historyItem = {
        gameId: game.id,
        gameName: game.title,
        platform: game.platforms[0] || 'PC',
        // eslint-disable-next-line react-hooks/purity
        searchedAt: Date.now(),
        lowestPrice: game.price,
        cheapestPlatform: game.platforms[0] || 'Steam',
        imageUrl: game.imageUrl
      };

      if (db) {
        try {
          const docRef = doc(db, 'users', user.uid, 'search_history', game.id);
          await setDoc(docRef, historyItem);
        } catch (error) {
          console.error('Failed to log search history in Firestore:', error);
        }
      } else {
        // Save locally
        const localKey = `gameprice_history_${user.uid}`;
        const localHist = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = [historyItem, ...localHist.filter((item: { gameId: string }) => item.gameId !== game.id)].slice(0, 20);
        localStorage.setItem(localKey, JSON.stringify(updated));
      }
    }

    navigate(`/game/${game.id}?title=${encodeURIComponent(game.title)}`);
  };

  // Filter & Sort Operations
  const genres = ['All', 'Action', 'RPG', 'Sci-Fi', 'Adventure', 'Strategy', 'Simulation'];

  const filteredResults = results
    .filter(g => {
      // Genre filter
      if (selectedGenre !== 'All') {
        const gameGenre = g.genre?.toLowerCase() || '';
        const searchGenre = selectedGenre.toLowerCase();
        if (!gameGenre.includes(searchGenre) && !g.title.toLowerCase().includes(searchGenre)) {
          return false;
        }
      }
      // Rating filter
      if (g.rating < minRating) return false;
      return true;
    })
    .sort((a, b) => {
      const priceA = parseFloat(a.price.replace('₹', '').replace(',', '')) || 0;
      const priceB = parseFloat(b.price.replace('₹', '').replace(',', '')) || 0;
      
      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      if (sortBy === 'discount') return parseInt(b.discount) - parseInt(a.discount);
      return 0; // default order
    });

  return (
    <div className="flex flex-col gap-6 w-full select-none pb-12">
      {/* Search Header */}
      <div>
        <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-100">Storefront Database</h2>
        <p className="text-slate-400 text-xs mt-1">Search the cross-platform catalog to fetch real-time prices.</p>
      </div>

      {/* Main Console Search Input wrapper */}
      <div className="relative" ref={suggestionRef}>
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Enter game title (e.g. Elden Ring)..."
              value={queryVal}
              onChange={(e) => {
                setQueryVal(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full bg-white/5 border border-white/5 rounded-xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple transition-all placeholder:text-slate-500"
            />
          </div>
          
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 rounded-xl border flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
              showFilters 
                ? 'bg-brand-purple/10 border-brand-purple text-brand-purple' 
                : 'glass border-white/5 text-slate-300 hover:bg-white/5'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>

          <button
            type="submit"
            className="px-6 rounded-xl bg-gradient-to-r from-brand-purple to-brand-purple-dark text-white text-sm font-semibold hover:shadow-lg hover:shadow-brand-purple/20 transition-all duration-300 shrink-0 cursor-pointer"
          >
            Scan Database
          </button>
        </form>

        {/* Auto-Complete Suggestion List */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-[56px] left-0 right-0 z-30 glass border border-white/10 bg-bg-darker/95 rounded-xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto">
            {suggestions.map((keyword, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSuggestionClick(keyword)}
                className="w-full text-left px-5 py-3 hover:bg-brand-purple/10 text-slate-200 text-sm font-medium transition-colors flex items-center gap-3 border-b border-white/5 last:border-0"
              >
                <Search className="w-4 h-4 text-slate-500" />
                {keyword}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Advanced Filter Collapse panel */}
      {showFilters && (
        <GlassCard glowColor="none" hoverGlow={false} className="border-white/5 p-6 flex flex-col sm:flex-row gap-6">
          {/* Genre filter */}
          <div className="flex-1 flex flex-col gap-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider pl-0.5">Genre Filter</span>
            <div className="flex flex-wrap gap-1.5">
              {genres.map(g => (
                <button
                  key={g}
                  onClick={() => setSelectedGenre(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedGenre === g 
                      ? 'bg-brand-purple/15 border-brand-purple text-brand-purple' 
                      : 'bg-white/5 border-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Rating Slider */}
          <div className="w-full sm:w-48 flex flex-col gap-2">
            <div className="flex justify-between items-center pl-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Min Rating</span>
              <span className="text-xs text-yellow-400 font-bold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-current" />
                {minRating.toFixed(1)}+
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="w-full accent-brand-purple cursor-pointer bg-slate-800 rounded-lg h-1.5"
            />
          </div>

          {/* Sort Menu */}
          <div className="w-full sm:w-48 flex flex-col gap-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider pl-0.5">Sort Sequence</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-bg-dark border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-brand-purple"
            >
              <option value="default">Best Match (Relevance)</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
            </select>
          </div>
        </GlassCard>
      )}

      {/* Grid Results Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <GameCardSkeleton key={i} />)}
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="glass rounded-2xl p-16 border border-white/5 flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
            <Gamepad2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-200">No Scanning Matches</h3>
            <p className="text-slate-500 text-xs mt-1">Please insert a different keyword or alter active filter layers.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredResults.map((game) => (
            <GlassCard
              key={game.id}
              onClick={() => handleGameClick(game)}
              className="p-3 border-white/5 flex flex-col gap-3 h-full group"
            >
              {/* Card visual wrapper */}
              <div className="relative aspect-video rounded-xl overflow-hidden border border-white/5 bg-slate-900 shrink-0">
                <img
                  src={game.imageUrl}
                  alt={game.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    // Fallback image in case of load failure
                    (e.target as HTMLImageElement).src = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg';
                  }}
                />
                
                {/* Discount banner */}
                {parseInt(game.discount) > 0 && (
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-green-500 font-display font-extrabold text-[10px] text-white">
                    -{game.discount}% OFF
                  </div>
                )}
              </div>

              {/* Title & metadata block */}
              <div className="flex-1 flex flex-col justify-between gap-2 p-1">
                <div>
                  <h4 className="font-display font-bold text-sm text-slate-200 truncate group-hover:text-brand-purple transition-colors">
                    {game.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-yellow-400 font-extrabold flex items-center gap-0.5 shrink-0">
                      <Star className="w-3 h-3 fill-current" />
                      {game.rating ? game.rating.toFixed(1) : '4.5'}
                    </span>
                    <span className="text-slate-600 text-[10px]">•</span>
                    <span className="text-[9px] text-slate-500 truncate font-semibold">
                      {game.genre || 'Action, RPG'}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-end border-t border-white/5 pt-2 mt-2">
                  <div className="flex flex-col">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Lowest Deal</span>
                    <span className="text-sm font-extrabold text-green-400">
                      {game.price === 'Check Stores' ? 'Check Stores' : game.price.startsWith('₹') ? game.price : `₹${game.price}`}
                    </span>
                  </div>
                  <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-slate-400 group-hover:text-brand-purple group-hover:border-brand-purple/20 transition-all">
                    <Eye className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};
export default SearchPage;
