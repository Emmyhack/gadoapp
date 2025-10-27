import AsyncStorage from '@react-native-async-storage/async-storage';
import {PublicKey} from '@solana/web3.js';

interface TokenMetadata {
  mint: string;
  name: string;
  symbol: string;
  decimals: number;
  logoURI?: string;
  verified?: boolean;
  tags?: string[];
}

interface CachedMetadata {
  metadata: TokenMetadata;
  timestamp: number;
}

export class TokenMetadataService {
  private static instance: TokenMetadataService;
  private readonly cacheTimeout = 24 * 60 * 60 * 1000; // 24 hours cache
  
  // Jupiter Token List API - comprehensive token metadata
  private readonly jupiterTokenListUrl = 'https://token.jup.ag/all';
  
  // Solana Token List for additional verification
  private readonly solanaTokenListUrl = 'https://raw.githubusercontent.com/solana-labs/token-list/main/src/tokens/solana.tokenlist.json';
  
  private tokenRegistry: Map<string, TokenMetadata> = new Map();
  private registryLoaded = false;

  private constructor() {}

  public static getInstance(): TokenMetadataService {
    if (!TokenMetadataService.instance) {
      TokenMetadataService.instance = new TokenMetadataService();
    }
    return TokenMetadataService.instance;
  }

  /**
   * Initialize token registry by loading from Jupiter and Solana token lists
   */
  async initializeRegistry(): Promise<void> {
    if (this.registryLoaded) return;

    try {
      // Check if we have cached registry data
      const cachedRegistry = await this.getCachedRegistry();
      if (cachedRegistry && Date.now() - cachedRegistry.timestamp < this.cacheTimeout) {
        this.tokenRegistry = new Map(cachedRegistry.tokens);
        this.registryLoaded = true;
        return;
      }

      // Load fresh data from APIs
      await Promise.all([
        this.loadJupiterTokenList(),
        this.loadSolanaTokenList(),
      ]);

      // Cache the registry
      await this.setCachedRegistry({
        tokens: Array.from(this.tokenRegistry.entries()),
        timestamp: Date.now(),
      });

      this.registryLoaded = true;
    } catch (error) {
      console.error('Error initializing token registry:', error);
      // Load from cache even if expired
      const cachedRegistry = await this.getCachedRegistry();
      if (cachedRegistry) {
        this.tokenRegistry = new Map(cachedRegistry.tokens);
        this.registryLoaded = true;
      }
    }
  }

  /**
   * Get token metadata by mint address
   */
  async getTokenMetadata(mintAddress: string): Promise<TokenMetadata | null> {
    try {
      // Validate mint address
      new PublicKey(mintAddress);
    } catch {
      return null;
    }

    // Ensure registry is loaded
    if (!this.registryLoaded) {
      await this.initializeRegistry();
    }

    // Check registry first
    const metadata = this.tokenRegistry.get(mintAddress);
    if (metadata) {
      return metadata;
    }

    // Check cache for individual token
    const cached = await this.getCachedTokenMetadata(mintAddress);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.metadata;
    }

    // If not found, try to fetch from Metaplex (on-chain metadata)
    try {
      const onChainMetadata = await this.fetchOnChainMetadata(mintAddress);
      if (onChainMetadata) {
        await this.setCachedTokenMetadata(mintAddress, {
          metadata: onChainMetadata,
          timestamp: Date.now(),
        });
        return onChainMetadata;
      }
    } catch (error) {
      console.warn('Could not fetch on-chain metadata:', error);
    }

    // Return cached data even if expired
    if (cached) {
      return cached.metadata;
    }

    return null;
  }

  /**
   * Get metadata for multiple tokens
   */
  async getMultipleTokenMetadata(mintAddresses: string[]): Promise<Record<string, TokenMetadata | null>> {
    const results: Record<string, TokenMetadata | null> = {};
    
    await Promise.all(
      mintAddresses.map(async (mint) => {
        results[mint] = await this.getTokenMetadata(mint);
      })
    );

    return results;
  }

  /**
   * Search tokens by name or symbol
   */
  searchTokens(query: string, limit = 50): TokenMetadata[] {
    if (!this.registryLoaded) {
      console.warn('Token registry not loaded yet');
      return [];
    }

    const lowercaseQuery = query.toLowerCase();
    const results: TokenMetadata[] = [];

    for (const token of this.tokenRegistry.values()) {
      if (
        token.name.toLowerCase().includes(lowercaseQuery) ||
        token.symbol.toLowerCase().includes(lowercaseQuery)
      ) {
        results.push(token);
        if (results.length >= limit) break;
      }
    }

    return results.sort((a, b) => {
      // Prioritize verified tokens
      if (a.verified !== b.verified) {
        return a.verified ? -1 : 1;
      }
      // Then sort by name
      return a.name.localeCompare(b.name);
    });
  }

  /**
   * Load Jupiter token list
   */
  private async loadJupiterTokenList(): Promise<void> {
    try {
      const response = await fetch(this.jupiterTokenListUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const tokens = await response.json();
      
      for (const token of tokens) {
        if (token.address && token.symbol && token.name) {
          this.tokenRegistry.set(token.address, {
            mint: token.address,
            name: token.name,
            symbol: token.symbol,
            decimals: token.decimals || 0,
            logoURI: token.logoURI,
            verified: token.verified || false,
            tags: token.tags || [],
          });
        }
      }
    } catch (error) {
      console.error('Error loading Jupiter token list:', error);
    }
  }

  /**
   * Load Solana token list for additional verification
   */
  private async loadSolanaTokenList(): Promise<void> {
    try {
      const response = await fetch(this.solanaTokenListUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const tokens = data.tokens || [];
      
      for (const token of tokens) {
        if (token.address && token.symbol && token.name) {
          // Update existing token or add new one
          const existing = this.tokenRegistry.get(token.address);
          this.tokenRegistry.set(token.address, {
            mint: token.address,
            name: token.name,
            symbol: token.symbol,
            decimals: token.decimals || 0,
            logoURI: token.logoURI || existing?.logoURI,
            verified: true, // Solana token list is considered verified
            tags: token.tags || existing?.tags || [],
          });
        }
      }
    } catch (error) {
      console.error('Error loading Solana token list:', error);
    }
  }

  /**
   * Fetch on-chain metadata (placeholder - would need Metaplex integration)
   */
  private async fetchOnChainMetadata(mintAddress: string): Promise<TokenMetadata | null> {
    // This would integrate with Metaplex to fetch on-chain metadata
    // For now, return null as this requires additional setup
    return null;
  }

  /**
   * Cache token registry
   */
  private async setCachedRegistry(data: { tokens: [string, TokenMetadata][]; timestamp: number }): Promise<void> {
    try {
      await AsyncStorage.setItem('token_registry', JSON.stringify(data));
    } catch (error) {
      console.error('Error caching token registry:', error);
    }
  }

  /**
   * Get cached token registry
   */
  private async getCachedRegistry(): Promise<{ tokens: [string, TokenMetadata][]; timestamp: number } | null> {
    try {
      const cached = await AsyncStorage.getItem('token_registry');
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error getting cached token registry:', error);
      return null;
    }
  }

  /**
   * Cache individual token metadata
   */
  private async setCachedTokenMetadata(mintAddress: string, data: CachedMetadata): Promise<void> {
    try {
      await AsyncStorage.setItem(`token_meta_${mintAddress}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error caching token metadata:', error);
    }
  }

  /**
   * Get cached individual token metadata
   */
  private async getCachedTokenMetadata(mintAddress: string): Promise<CachedMetadata | null> {
    try {
      const cached = await AsyncStorage.getItem(`token_meta_${mintAddress}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error getting cached token metadata:', error);
      return null;
    }
  }

  /**
   * Clear all cached metadata
   */
  async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const metadataKeys = keys.filter(key => 
        key === 'token_registry' || key.startsWith('token_meta_')
      );
      await AsyncStorage.multiRemove(metadataKeys);
      this.tokenRegistry.clear();
      this.registryLoaded = false;
    } catch (error) {
      console.error('Error clearing metadata cache:', error);
    }
  }
}

export default TokenMetadataService.getInstance();