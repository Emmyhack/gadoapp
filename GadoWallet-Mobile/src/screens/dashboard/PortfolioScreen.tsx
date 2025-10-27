import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

import {colors, spacing, typography, borderRadius, shadows} from '../../theme';
import {DashboardStackParamList} from '../../types/navigation';
import {useWallet} from '../../providers/WalletProvider';
import {useSolana} from '../../providers/SolanaProvider';
import {useToast} from '../../components/Toast';
import {useNetworkStatus} from '../../components/NetworkStatus';
import {PortfolioSkeleton} from '../../components/Skeleton';
import Button from '../../components/Button';
import UXService from '../../services/UXService';
import {usePerformanceTracking} from '../../services/PerformanceMonitor';
import {useAccessibility} from '../../services/AccessibilityService';
import PriceService from '../../services/PriceService';
import TokenMetadataService from '../../services/TokenMetadataService';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

interface TokenBalance {
  mint: string;
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  uiAmount: number;
  usdValue?: number;
  verified?: boolean;
  logoURI?: string;
}

const PortfolioScreen: React.FC<NativeStackScreenProps<DashboardStackParamList, 'Portfolio'>> = ({
  navigation,
}) => {
  const {connected, publicKey, walletName} = useWallet();
  const {connection} = useSolana();
  const {showSuccess, showError, showInfo} = useToast();
  const {isOffline} = useNetworkStatus();
  const {trackScreenLoad, trackMemory} = usePerformanceTracking();
  const {
    announceForAccessibility,
    announceNavigation,
    getAccessibilityProps,
    shouldReduceMotion,
  } = useAccessibility();
  
  const [solBalance, setSolBalance] = useState<number>(0);
  const [tokenBalances, setTokenBalances] = useState<TokenBalance[]>([]);
  const [totalUsdValue, setTotalUsdValue] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBalances = async () => {
    if (!connected || !publicKey || !connection) return;

    // Show network error if offline
    if (isOffline) {
      showError('No Internet Connection', 'Please check your network and try again.');
      return;
    }

    // Start performance tracking
    const loadTracker = trackScreenLoad('Portfolio', refreshing ? 'refresh' : 'initial');

    try {
      setLoading(true);
      UXService.selection(); // Haptic feedback for loading start
      
      // Announce loading state for accessibility
      if (refreshing) {
        announceForAccessibility('Refreshing portfolio data');
      }

      // Track memory usage
      trackMemory('portfolio_fetch_start');

      // Fetch SOL balance
      const balance = await connection.getBalance(publicKey);
      const solAmount = balance / 1e9; // Convert lamports to SOL
      setSolBalance(solAmount);

      // Fetch token balances
      const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
        publicKey,
        {programId: new (await import('@solana/web3.js')).PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')},
      );

      const tokens: TokenBalance[] = [];
      for (const account of tokenAccounts.value) {
        const tokenInfo = account.account.data.parsed.info;
        if (tokenInfo.tokenAmount.uiAmount > 0) {
          // Get token metadata
          const metadata = await TokenMetadataService.getTokenMetadata(tokenInfo.mint);
          
          tokens.push({
            mint: tokenInfo.mint,
            symbol: metadata?.symbol || 'UNKNOWN',
            name: metadata?.name || 'Unknown Token',
            balance: tokenInfo.tokenAmount.amount,
            decimals: tokenInfo.tokenAmount.decimals,
            uiAmount: tokenInfo.tokenAmount.uiAmount,
            verified: metadata?.verified,
            logoURI: metadata?.logoURI,
          });
        }
      }
      setTokenBalances(tokens);

      // Calculate total USD value using real price data
      try {
        const { price: solPrice } = await PriceService.getSolPrice();
        const totalUsdValue = solAmount * solPrice;
        
        // Add USD values for tokens if we have price data
        let tokenUsdValue = 0;
        for (const token of tokens) {
          const tokenPrice = await PriceService.getTokenPriceByMint(token.mint);
          if (tokenPrice) {
            token.usdValue = (token.uiAmount || 0) * tokenPrice.price;
            tokenUsdValue += token.usdValue;
          }
        }
        
        setTotalUsdValue(totalUsdValue + tokenUsdValue);
        setTokenBalances([...tokens]); // Update tokens with USD values
      } catch (priceError) {
        console.warn('Could not fetch price data:', priceError);
        // Fallback to estimated value or show warning
        setTotalUsdValue(solAmount * 100); // Fallback price
      }
      
      // Show success feedback for refresh
      if (refreshing) {
        showSuccess('Portfolio Updated', 'Your portfolio data has been refreshed');
        UXService.success();
        announceForAccessibility('Portfolio data refreshed successfully');
      }
      
      // End performance tracking
      loadTracker.finish(true);
      trackMemory('portfolio_fetch_end');
    } catch (error) {
      console.error('Error fetching balances:', error);
      showError('Failed to Load Portfolio', 'Unable to fetch your portfolio data. Please try again.');
      UXService.error();
      
      // Accessibility announcement for error
      announceForAccessibility('Failed to load portfolio data. Please try again.');
      
      // End performance tracking with error
      loadTracker.finish(false, (error as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBalances();
  }, [connected, publicKey]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBalances();
  };

  const formatBalance = (balance: number, decimals: number = 4) => {
    return balance.toFixed(decimals);
  };

  const formatUsd = (amount: number) => {
    return `$${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  if (!connected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.disconnectedContainer}>
          <Icon name="account-balance-wallet" size={64} color={colors.textSecondary} />
          <Text style={styles.disconnectedTitle}>Wallet Not Connected</Text>
          <Text style={styles.disconnectedDescription}>
            Connect your wallet to view your portfolio
          </Text>
          <Button
            title="Connect Wallet"
            onPress={() => showInfo('Connect Wallet', 'Navigation to connect wallet screen')}
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <PortfolioSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.walletName}>{walletName || 'Wallet'}</Text>
          </View>
          <TouchableOpacity
            style={styles.activityButton}
            onPress={() => {
              UXService.buttonPress();
              showInfo('Activity', 'Activity screen would open here');
            }}>
            <Icon name="history" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Portfolio Value Card */}
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          style={styles.portfolioCard}>
          <Text style={styles.portfolioLabel}>Total Portfolio Value</Text>
          <Text style={styles.portfolioValue}>
            {loading ? '...' : formatUsd(totalUsdValue)}
          </Text>
          <View style={styles.portfolioActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                UXService.buttonPress();
                showInfo('Send Tokens', 'Send tokens screen would open here');
              }}>
              <Icon name="send" size={20} color={colors.white} />
              <Text style={styles.actionButtonText}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                UXService.buttonPress();
                showInfo('Receive Tokens', 'Receive tokens screen would open here');
              }}>
              <Icon name="qr-code" size={20} color={colors.white} />
              <Text style={styles.actionButtonText}>Receive</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionItem}
            onPress={() => {
              UXService.buttonPress();
              showInfo('Manage Heirs', 'Manage heirs screen would open here');
            }}>
            <View style={[styles.quickActionIcon, {backgroundColor: colors.accent + '20'}]}>
              <Icon name="people" size={24} color={colors.accent} />
            </View>
            <Text style={styles.quickActionText}>Manage Heirs</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickActionItem}
            onPress={() => {
              UXService.buttonPress();
              showInfo('Settings', 'Settings screen would open here');
            }}>
            <View style={[styles.quickActionIcon, {backgroundColor: colors.warning + '20'}]}>
              <Icon name="settings" size={24} color={colors.warning} />
            </View>
            <Text style={styles.quickActionText}>Settings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickActionItem}
            onPress={() => {
              UXService.buttonPress();
              showInfo('Claim Inheritance', 'Claim inheritance screen would open here');
            }}>
            <View style={[styles.quickActionIcon, {backgroundColor: colors.success + '20'}]}>
              <Icon name="redeem" size={24} color={colors.success} />
            </View>
            <Text style={styles.quickActionText}>Claim</Text>
          </TouchableOpacity>
        </View>

        {/* Assets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Assets</Text>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <>
              {/* SOL Balance */}
              <View style={styles.assetItem}>
                <View style={styles.assetInfo}>
                  <View style={[styles.assetIcon, {backgroundColor: colors.solana + '20'}]}>
                    <Text style={[styles.assetSymbol, {color: colors.solana}]}>SOL</Text>
                  </View>
                  <View style={styles.assetDetails}>
                    <Text style={styles.assetName}>Solana</Text>
                    <Text style={styles.assetSymbolText}>SOL</Text>
                  </View>
                </View>
                <View style={styles.assetBalance}>
                  <Text style={styles.assetAmount}>{formatBalance(solBalance)}</Text>
                  <Text style={styles.assetValue}>{formatUsd(solBalance * 100)}</Text>
                </View>
              </View>

              {/* Token Balances */}
              {tokenBalances.map((token, index) => (
                <View key={token.mint} style={styles.assetItem}>
                  <View style={styles.assetInfo}>
                    <View style={[styles.assetIcon, {backgroundColor: colors.textSecondary + '20'}]}>
                      <Text style={[styles.assetSymbol, {color: colors.textSecondary}]}>
                        {token.symbol.substring(0, 3)}
                      </Text>
                    </View>
                    <View style={styles.assetDetails}>
                      <Text style={styles.assetName}>{token.name}</Text>
                      <Text style={styles.assetSymbolText}>{token.symbol}</Text>
                    </View>
                  </View>
                  <View style={styles.assetBalance}>
                    <Text style={styles.assetAmount}>{formatBalance(token.uiAmount)}</Text>
                    <Text style={styles.assetValue}>
                      {token.usdValue ? formatUsd(token.usdValue) : '--'}
                    </Text>
                  </View>
                </View>
              ))}

              {tokenBalances.length === 0 && (
                <View style={styles.emptyState}>
                  <Icon name="account-balance-wallet" size={48} color={colors.textSecondary} />
                  <Text style={styles.emptyStateText}>No tokens found</Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  greeting: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  walletName: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  activityButton: {
    padding: spacing.sm,
  },
  portfolioCard: {
    margin: spacing.lg,
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    ...shadows.md,
  },
  portfolioLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.white,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  portfolioValue: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    marginBottom: spacing.lg,
  },
  portfolioActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    gap: spacing.xs,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  quickActionItem: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  loadingContainer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  assetItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  assetInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  assetIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  assetSymbol: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  assetDetails: {
    flex: 1,
  },
  assetName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  assetSymbolText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  assetBalance: {
    alignItems: 'flex-end',
  },
  assetAmount: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  assetValue: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyStateText: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  disconnectedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  disconnectedTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  disconnectedDescription: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  connectButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
  },
  connectButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
});

export default PortfolioScreen;