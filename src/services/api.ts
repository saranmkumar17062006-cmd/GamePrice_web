export interface GameModel {
  id: string;
  title: string;
  price: string;
  discount: string;
  imageUrl: string;
  description: string;
  rating: number;
  platforms: string[];
  genre?: string;
  releaseDate?: string;
}

export interface StorePriceModel {
  storeName: string;
  price: string;
  originalPrice: string;
  discount: string;
  isCheapest: boolean;
  url: string;
  logoUrl: string;
  saleExpiryDate: string;
  availabilityStatus: string;
}

export interface PriceDetailsResponse {
  prices: StorePriceModel[];
  subscriptions: string[];
  regionalPrices: Record<string, string>;
}

export interface ForecastModel {
  gameId: string;
  predictedPrice: string;
  recommendation: 'BUY NOW' | 'WAIT';
  confidence: number;
  bestTimeToBuy: string;
  highestPrice: string;
  lowestPrice: string;
  averagePrice: string;
  history7d: number[];
  history30d: number[];
  history6m: number[];
  history1y: number[];
  dealScore: number;
  nextSaleProbability: string;
  predictionCalendar: Record<string, string>;
  analysis: string;
}

export interface NewsModel {
  id: string;
  title: string;
  description: string;
  saleType: 'sale' | 'free_game';
  startDate: string;
  endDate: string;
  storeName: string;
  imageUrl: string;
}

export interface ChatResponse {
  reply: string;
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_PREFIX = '/api/v1';

export class ApiService {
  private static isConnected = true;

  static checkConnectionStatus(): boolean {
    return this.isConnected;
  }

  private static async request<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${BASE_URL}${API_PREFIX}${path}`;
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...(options?.headers || {}),
        },
        ...options,
      });

      this.isConnected = true;

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Request to ${url} failed:`, error);
      // Mark as disconnected if fetch fails (connection refused/network error)
      this.isConnected = false;
      throw error;
    }
  }

  static async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${BASE_URL}/`, { method: 'GET' });
      this.isConnected = response.ok;
      return response.ok;
    } catch {
      this.isConnected = false;
      return false;
    }
  }

  static async searchGames(query: string): Promise<GameModel[]> {
    try {
      // Backend expects parameter 'q'
      return await this.request<GameModel[]>(`/games/search?q=${encodeURIComponent(query)}`);
    } catch (error) {
      if (!this.isConnected) {
        // Return offline mock results matching search criteria
        return this.getMockSearchResults(query);
      }
      throw error;
    }
  }

  static async getTrendingGames(): Promise<GameModel[]> {
    try {
      return await this.request<GameModel[]>('/games/trending');
    } catch (error) {
      if (!this.isConnected) {
        return this.getMockTrendingGames();
      }
      throw error;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static async getGameDetails(id: string): Promise<any> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return await this.request<any>(`/games/${id}/details`);
    } catch (error) {
      if (!this.isConnected) {
        return this.getMockGameDetails(id);
      }
      throw error;
    }
  }

  static async getGamePrices(id: string, title: string): Promise<PriceDetailsResponse> {
    try {
      return await this.request<PriceDetailsResponse>(`/games/${id}/prices?title=${encodeURIComponent(title)}`);
    } catch (error) {
      if (!this.isConnected) {
        return this.getMockGamePrices(title);
      }
      throw error;
    }
  }

  static async getGameForecast(id: string, currentPrice: number, title: string): Promise<ForecastModel> {
    try {
      return await this.request<ForecastModel>(`/games/${id}/forecast?current_price=${currentPrice}&title=${encodeURIComponent(title)}`);
    } catch (error) {
      if (!this.isConnected) {
        return this.getMockGameForecast(id, currentPrice, title);
      }
      throw error;
    }
  }

  static async getGamingNews(): Promise<NewsModel[]> {
    try {
      return await this.request<NewsModel[]>('/news/gaming');
    } catch (error) {
      if (!this.isConnected) {
        return this.getMockNews();
      }
      throw error;
    }
  }

  static async askChatbot(message: string): Promise<ChatResponse> {
    try {
      return await this.request<ChatResponse>('/chat/ask', {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
    } catch (error) {
      if (!this.isConnected) {
        return { reply: this.getMockChatResponse(message) };
      }
      throw error;
    }
  }

  // --- Offline Mock Helpers ---
  private static getMockSearchResults(query: string): GameModel[] {
    const q = query.toLowerCase();
    const allGames = this.getMockTrendingGames();
    const filtered = allGames.filter(g => g.title.toLowerCase().includes(q));
    if (filtered.length > 0) return filtered;
    
    return [
      {
        id: `offline_${Date.now()}`,
        title: query,
        price: 'Check Stores',
        discount: '0%',
        imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
        description: 'Offline fallback search result. Backend is not connected.',
        rating: 0,
        platforms: ['Steam', 'Epic', 'PlayStation', 'Xbox'],
        genre: 'Simulation',
        releaseDate: 'N/A'
      }
    ];
  }

  private static getMockTrendingGames(): GameModel[] {
    return [
      { id: '1', title: 'Elden Ring', price: '3,599', discount: '30', imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg', description: 'A massive dark-fantasy RPG.', rating: 4.8, platforms: ['PC', 'PS5', 'Xbox'], genre: 'RPG', releaseDate: '2022' },
      { id: '2', title: 'Cyberpunk 2077', price: '2,999', discount: '50', imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg', description: 'Futuristic sci-fi action adventure.', rating: 4.5, platforms: ['PC', 'PS5', 'Xbox'], genre: 'Action', releaseDate: '2020' },
      { id: '3', title: 'Starfield', price: '4,399', discount: '20', imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1716740/header.jpg', description: 'Space exploration adventure.', rating: 4.1, platforms: ['PC', 'Xbox'], genre: 'Sci-Fi', releaseDate: '2023' },
      { id: '4', title: 'GTA V', price: '1,979', discount: '60', imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/271590/header.jpg', description: 'Multiplayer sandbox action.', rating: 4.7, platforms: ['PC', 'PS4', 'PS5', 'Xbox'], genre: 'Action', releaseDate: '2013' }
    ];
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private static getMockGameDetails(id: string): any {
    const list = this.getMockTrendingGames();
    const found = list.find(g => g.id === id);
    if (found) {
      return {
        id: found.id,
        name: found.title,
        description: found.description || 'Offline details summary.',
        rating: found.rating,
        background_image: found.imageUrl,
        released: found.releaseDate,
        genres: [{ name: found.genre }],
        platforms: found.platforms.map(p => ({ platform: { name: p } }))
      };
    }
    return {
      id,
      name: 'Offline Game Details',
      description: 'The backend server is offline. This is cached fallback details description.',
      rating: 4.0,
      background_image: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
      released: '2024',
      genres: [{ name: 'Action' }],
      platforms: [{ platform: { name: 'PC' } }]
    };
  }

  private static getMockGamePrices(title: string): PriceDetailsResponse {
    return {
      prices: [
        { storeName: 'Steam', price: '₹2,519', originalPrice: '₹3,599', discount: '30%', isCheapest: true, url: 'https://store.steampowered.com', logoUrl: 'steam', saleExpiryDate: 'Ends in 3 days', availabilityStatus: 'Available' },
        { storeName: 'Epic Games Store', price: '₹2,879', originalPrice: '₹3,599', discount: '20%', isCheapest: false, url: 'https://epicgames.com', logoUrl: 'epic_games_store', saleExpiryDate: 'Ends in 5 days', availabilityStatus: 'Available' },
        { storeName: 'GOG', price: '₹2,999', originalPrice: '₹3,599', discount: '16%', isCheapest: false, url: 'https://gog.com', logoUrl: 'gog', saleExpiryDate: 'Ongoing', availabilityStatus: 'Available' },
        { storeName: 'PlayStation Store', price: '₹3,999', originalPrice: '₹3,999', discount: '0%', isCheapest: false, url: 'https://playstation.com', logoUrl: 'playstation_store', saleExpiryDate: 'N/A', availabilityStatus: 'Available' }
      ],
      subscriptions: title.toLowerCase().includes('starfield') ? ['Xbox Game Pass'] : [],
      regionalPrices: {
        'India': '₹2,519',
        'USA': '$29.99',
        'UK': '£24.99'
      }
    };
  }

  private static getMockGameForecast(id: string, currentPrice: number, title: string): ForecastModel {
    const discountedPrice = Math.round(currentPrice * 0.75);
    return {
      gameId: id,
      predictedPrice: `₹${discountedPrice.toLocaleString()}`,
      recommendation: 'WAIT',
      confidence: 0.92,
      bestTimeToBuy: 'Expected in 14 Days',
      highestPrice: `₹${Math.round(currentPrice * 1.25).toLocaleString()}`,
      lowestPrice: `₹${Math.round(currentPrice * 0.7).toLocaleString()}`,
      averagePrice: `₹${currentPrice.toLocaleString()}`,
      history7d: [0.85, 0.82, 0.88, 0.78, 0.72, 0.75, 0.70],
      history30d: [0.90, 0.88, 0.85, 0.80, 0.82, 0.75, 0.72, 0.70, 0.68, 0.65],
      history6m: [0.92, 0.9, 0.85, 0.88, 0.8, 0.75, 0.78, 0.7, 0.68, 0.65, 0.6, 0.55],
      history1y: [0.95, 0.92, 0.9, 0.88, 0.85, 0.8, 0.82, 0.78, 0.75, 0.7, 0.68, 0.65, 0.6, 0.55, 0.5],
      dealScore: 78,
      nextSaleProbability: '92% during upcoming Steam Summer Sale',
      predictionCalendar: {
        'Summer Sale': `₹${Math.round(discountedPrice * 0.95).toLocaleString()}`,
        'Autumn Sale': `₹${Math.round(discountedPrice * 0.9).toLocaleString()}`,
        'Winter Sale': `₹${Math.round(discountedPrice * 0.8).toLocaleString()}`
      },
      analysis: `Our AI algorithms predict a high chance of a price drop for ${title} during seasonal sales. Waiting is highly recommended.`
    };
  }

  private static getMockNews(): NewsModel[] {
    return [
      { id: 'news1', title: 'Steam Summer Sale 2026', description: 'Massive discounts are coming to Steam! Prepare your wallets.', saleType: 'sale', startDate: 'June 25, 2026', endDate: 'July 9, 2026', storeName: 'Steam', imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/570/header.jpg' },
      { id: 'news2', title: 'Epic Mega Sale 2026', description: 'Active mega savings and coupon renews!', saleType: 'sale', startDate: 'Active Now', endDate: 'June 18, 2026', storeName: 'Epic Games Store', imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg' },
      { id: 'news3', title: 'Chivalry 2 (Free this Week)', description: 'Claim Chivalry 2 for free on the Epic Games Store.', saleType: 'free_game', startDate: 'Active Now', endDate: 'June 11, 2026', storeName: 'Epic Games Store', imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg' }
    ];
  }

  private static getMockChatResponse(message: string): string {
    const text = message.toLowerCase();
    if (text.includes('elden') || text.includes('ring')) {
      return 'Elden Ring is currently ₹2,519 (30% off) on Steam. Our AI models predict a 90% probability of a price drop to ₹1,999 in the upcoming Steam Summer Sale (June 25). I highly recommend waiting!';
    }
    if (text.includes('gta') || text.includes('grand theft auto')) {
      return 'Grand Theft Auto V is ₹950 on GOG (cheapest) and ₹1,979 on Steam. The Deal Score is 95/100, which is an excellent time to buy!';
    }
    if (text.includes('game pass') || text.includes('subscription')) {
      return 'Starfield and Forza Horizon 5 are currently included in Xbox Game Pass. Check them out there!';
    }
    return 'Based on machine learning models, seasonal sales yield the highest discounts. Feel free to ask about Elden Ring, GTA V, or active sales!';
  }
}
