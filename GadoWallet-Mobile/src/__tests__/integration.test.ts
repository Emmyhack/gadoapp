/**
 * Integration Test for GadoWallet Mobile App
 * Tests all the production services we implemented
 */

// Mock fetch for API calls
(globalThis as any).fetch = jest.fn();

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

describe('GadoWallet Production Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    ((globalThis as any).fetch as jest.Mock).mockClear();
  });

  describe('Price Service Integration', () => {
    it('should fetch real SOL price from CoinGecko API', async () => {
      // Mock successful CoinGecko API response
      ((globalThis as any).fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          solana: { usd: 125.50 }
        })
      });

      const { PriceService } = require('../services/PriceService');
      const priceService = new PriceService();
      const price = await priceService.getSolPrice();
      
      expect(((globalThis as any).fetch as jest.Mock)).toHaveBeenCalledWith(
        'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd'
      );
      expect(price).toBe(125.50);
    });

    it('should handle API failures with fallback', async () => {
      // Mock API failure
      ((globalThis as any).fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const { PriceService } = require('../services/PriceService');
      const priceService = new PriceService();
      const price = await priceService.getSolPrice();
      
      // Should return fallback price
      expect(price).toBe(100);
    });
  });

  describe('Token Metadata Service Integration', () => {
    it('should fetch token data from Jupiter API', async () => {
      const mockTokenData = [{
        address: 'So11111111111111111111111111111111111111112',
        symbol: 'SOL',
        name: 'Solana',
        decimals: 9,
        logoURI: 'https://example.com/sol.png',
        verified: true
      }];

      ((globalThis as any).fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTokenData)
      });

      const { TokenMetadataService } = require('../services/TokenMetadataService');
      const tokenService = new TokenMetadataService();
      
      await tokenService.initializeRegistry();
      const metadata = await tokenService.getTokenMetadata('So11111111111111111111111111111111111111112');

      expect(metadata).toEqual({
        symbol: 'SOL',
        name: 'Solana',
        decimals: 9,
        logoURI: 'https://example.com/sol.png',
        verified: true
      });
    });
  });

  describe('Transaction History Service', () => {
    it('should format transaction data correctly', () => {
      const mockTransaction = {
        blockTime: 1640995200,
        meta: {
          err: null,
          preBalances: [1000000000, 0],
          postBalances: [999000000, 1000000],
          preTokenBalances: [],
          postTokenBalances: []
        },
        transaction: {
          message: {
            accountKeys: [
              { pubkey: 'sender123', signer: true, writable: true },
              { pubkey: 'receiver456', signer: false, writable: true }
            ],
            instructions: [{
              programId: '11111111111111111111111111111112',
              accounts: [0, 1],
              data: 'transfer_data'
            }]
          },
          signatures: ['signature123']
        }
      };

      const { TransactionHistoryService } = require('../services/TransactionHistoryService');
      const txService = new TransactionHistoryService();
      const formatted = txService.formatTransaction(mockTransaction, 'sender123');

      expect(formatted).toMatchObject({
        signature: 'signature123',
        timestamp: 1640995200,
        type: 'transfer',
        status: 'success'
      });
    });
  });

  describe('Wallet Provider Integration', () => {
    it('should handle wallet connection flow', () => {
      const { WALLET_CONFIGS } = require('../providers/WalletProvider');
      
      // Verify wallet configurations exist
      expect(WALLET_CONFIGS).toBeDefined();
      expect(WALLET_CONFIGS.phantom).toBeDefined();
      expect(WALLET_CONFIGS.solflare).toBeDefined();
      expect(WALLET_CONFIGS.backpack).toBeDefined();

      // Verify wallet config structure
      expect(WALLET_CONFIGS.phantom.name).toBe('Phantom');
      expect(WALLET_CONFIGS.phantom.scheme).toBe('phantom://');
    });
  });

  describe('End-to-End Flow Simulation', () => {
    it('should handle complete wallet portfolio flow', async () => {
      // Mock all required API responses
      ((globalThis as any).fetch as jest.Mock)
        // Price API call
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ solana: { usd: 125.50 } })
        })
        // Token metadata API call
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve([{
            address: 'So11111111111111111111111111111111111111112',
            symbol: 'SOL',
            name: 'Solana',
            decimals: 9,
            verified: true
          }])
        });

      // Test integrated flow
      const { PriceService } = require('../services/PriceService');
      const { TokenMetadataService } = require('../services/TokenMetadataService');
      
      const priceService = new PriceService();
      const tokenService = new TokenMetadataService();

      // 1. Get SOL price
      const solPrice = await priceService.getSolPrice();
      expect(solPrice).toBe(125.50);

      // 2. Get token metadata
      await tokenService.initializeRegistry();
      const metadata = await tokenService.getTokenMetadata('So11111111111111111111111111111111111111112');
      expect(metadata?.symbol).toBe('SOL');

      // Verify the complete flow works
      expect(solPrice).toBeGreaterThan(0);
      expect(metadata).toBeDefined();
    });
  });

  describe('Error Handling Integration', () => {
    it('should gracefully handle all service failures', async () => {
      // Mock all APIs to fail
      ((globalThis as any).fetch as jest.Mock).mockRejectedValue(new Error('Network failure'));

      const { PriceService } = require('../services/PriceService');
      const { TokenMetadataService } = require('../services/TokenMetadataService');
      
      const priceService = new PriceService();
      const tokenService = new TokenMetadataService();

      // All services should handle failures gracefully
      const price = await priceService.getSolPrice();
      expect(price).toBe(100); // Fallback price

      // Token service should not crash
      const metadata = await tokenService.getTokenMetadata('invalid');
      expect(metadata).toBeNull();
    });
  });
});
