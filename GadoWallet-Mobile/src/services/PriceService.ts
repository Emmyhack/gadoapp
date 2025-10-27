import AsyncStorage from '@react-native-async-storage/async-storage';

interface TokenPrice {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  volume_24h: number;
  last_updated: string;
}

interface CachedPrice {
  price: number;
  timestamp: number;
  change24h: number;
}

export class PriceService {
  private static instance: PriceService;
  private readonly baseUrl = 'https://api.coingecko.com/api/v3';
  private readonly cacheTimeout = 5 * 60 * 1000; // 5 minutes cache
  
  private constructor() {}

  public static getInstance(): PriceService {
    if (!PriceService.instance) {
      PriceService.instance = new PriceService();
    }
    return PriceService.instance;
  }

  /**
   * Get SOL price in USD
   */
  async getSolPrice(): Promise<{ price: number; change24h: number }> {
    try {
      // Check cache first
      const cached = await this.getCachedPrice('solana');
      if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
        return { price: cached.price, change24h: cached.change24h };
      }

      // Fetch from CoinGecko
      const response = await fetch(
        `${this.baseUrl}/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      const solData = data.solana;
      
      if (!solData) {
        throw new Error('SOL price data not available');
      }

      const priceData = {
        price: solData.usd,
        change24h: solData.usd_24h_change || 0,
      };

      // Cache the result
      await this.setCachedPrice('solana', {
        price: priceData.price,
        timestamp: Date.now(),
        change24h: priceData.change24h,
      });

      return priceData;
    } catch (error) {
      console.error('Error fetching SOL price:', error);
      
      // Return cached data even if expired, or fallback
      const cached = await this.getCachedPrice('solana');
      if (cached) {
        return { price: cached.price, change24h: cached.change24h };
      }
      
      // Ultimate fallback to prevent app crashes
      return { price: 100, change24h: 0 };
    }
  }

  /**
   * Get multiple token prices by their CoinGecko IDs
   */
  async getTokenPrices(tokenIds: string[]): Promise<Record<string, TokenPrice>> {
    try {
      const idsParam = tokenIds.join(',');
      const response = await fetch(
        `${this.baseUrl}/coins/markets?vs_currency=usd&ids=${idsParam}&order=market_cap_desc&per_page=250&page=1&sparkline=false&price_change_percentage=24h`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: TokenPrice[] = await response.json();
      
      // Convert array to object keyed by ID
      const pricesMap: Record<string, TokenPrice> = {};
      data.forEach(token => {
        pricesMap[token.id] = token;
      });
      
      return pricesMap;
    } catch (error) {
      console.error('Error fetching token prices:', error);
      return {};
    }
  }

  /**
   * Get price for a specific token by mint address
   * Note: This requires a mapping service from mint address to CoinGecko ID
   */
  async getTokenPriceByMint(mintAddress: string): Promise<{ price: number; change24h: number } | null> {
    try {
      // For now, we'll use a simple mapping for common tokens
      // In production, you'd want a comprehensive mapping service
      const mintToCoinGeckoId: Record<string, string> = {
        'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v': 'usd-coin', // USDC
        'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB': 'tether', // USDT
        'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So': 'marinade-staked-sol', // mSOL
        'So11111111111111111111111111111111111111112': 'solana', // Wrapped SOL
      };

      const coinGeckoId = mintToCoinGeckoId[mintAddress];
      if (!coinGeckoId) {
        return null;
      }

      const response = await fetch(
        `${this.baseUrl}/simple/price?ids=${coinGeckoId}&vs_currencies=usd&include_24hr_change=true`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      const tokenData = data[coinGeckoId];
      
      if (!tokenData) {
        return null;
      }

      return {
        price: tokenData.usd,
        change24h: tokenData.usd_24h_change || 0,
      };
    } catch (error) {
      console.error('Error fetching token price by mint:', error);
      return null;
    }
  }

  /**
   * Search for tokens by name or symbol
   */
  async searchTokens(query: string): Promise<any[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search?query=${encodeURIComponent(query)}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.coins || [];
    } catch (error) {
      console.error('Error searching tokens:', error);
      return [];
    }
  }

  /**
   * Cache price data locally
   */
  private async setCachedPrice(key: string, data: CachedPrice): Promise<void> {
    try {
      await AsyncStorage.setItem(`price_${key}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error caching price:', error);
    }
  }

  /**
   * Get cached price data
   */
  private async getCachedPrice(key: string): Promise<CachedPrice | null> {
    try {
      const cached = await AsyncStorage.getItem(`price_${key}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error getting cached price:', error);
      return null;
    }
  }

  /**
   * Clear all cached prices
   */
  async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const priceKeys = keys.filter(key => key.startsWith('price_'));
      await AsyncStorage.multiRemove(priceKeys);
    } catch (error) {
      console.error('Error clearing price cache:', error);
    }
  }
}

export default PriceService.getInstance();