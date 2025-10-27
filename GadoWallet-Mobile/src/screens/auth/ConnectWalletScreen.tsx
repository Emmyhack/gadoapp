import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {colors, spacing, typography, borderRadius, shadows} from '../../theme';
import {ScreenProps} from '../../types/navigation';
import {useWallet, WalletType} from '../../providers/WalletProvider';

const WALLET_OPTIONS = [
  {
    type: 'phantom' as WalletType,
    name: 'Phantom',
    description: 'The most popular Solana wallet',
    icon: 'account-balance-wallet',
    color: colors.primary,
  },
  {
    type: 'solflare' as WalletType,
    name: 'Solflare',
    description: 'Secure and user-friendly',
    icon: 'local-fire-department',
    color: '#FF6B35',
  },
  {
    type: 'backpack' as WalletType,
    name: 'Backpack',
    description: 'Multi-chain wallet solution',
    icon: 'backpack',
    color: '#000000',
  },
];

const ConnectWalletScreen: React.FC<ScreenProps<'ConnectWallet'>> = ({
  navigation,
}) => {
  const {connect, connecting, connected} = useWallet();
  const [selectedWallet, setSelectedWallet] = useState<WalletType | null>(null);

  const handleWalletConnect = async (walletType: WalletType) => {
    try {
      setSelectedWallet(walletType);
      await connect(walletType);
      
      // Navigate to main app after successful connection
      if (connected) {
        navigation.navigate('Main', {screen: 'Dashboard', params: {screen: 'Portfolio'}});
      }
    } catch (error) {
      console.error('Connection error:', error);
      Alert.alert(
        'Connection Failed',
        'Unable to connect to wallet. Please try again.',
      );
    } finally {
      setSelectedWallet(null);
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Skip Wallet Connection?',
      'You can connect your wallet later in the settings.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Skip',
          onPress: () => navigation.navigate('Main', {screen: 'Dashboard', params: {screen: 'Portfolio'}}),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Connect Wallet</Text>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.description}>
          Choose a wallet to securely manage your digital assets and inheritance
          settings.
        </Text>

        <View style={styles.walletList}>
          {WALLET_OPTIONS.map((wallet) => (
            <TouchableOpacity
              key={wallet.type}
              style={styles.walletOption}
              onPress={() => handleWalletConnect(wallet.type)}
              disabled={connecting}>
              <View style={styles.walletInfo}>
                <View
                  style={[
                    styles.walletIcon,
                    {backgroundColor: wallet.color + '20'},
                  ]}>
                  <Icon
                    name={wallet.icon}
                    size={32}
                    color={wallet.color}
                  />
                </View>
                <View style={styles.walletDetails}>
                  <Text style={styles.walletName}>{wallet.name}</Text>
                  <Text style={styles.walletDescription}>
                    {wallet.description}
                  </Text>
                </View>
              </View>
              
              {connecting && selectedWallet === wallet.type ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Icon
                  name="chevron-right"
                  size={24}
                  color={colors.textSecondary}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoItem}>
            <Icon name="security" size={20} color={colors.secondary} />
            <Text style={styles.infoText}>
              Your private keys remain secure in your wallet
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="link" size={20} color={colors.secondary} />
            <Text style={styles.infoText}>
              Connect via secure deep linking protocol
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="no-accounts" size={20} color={colors.secondary} />
            <Text style={styles.infoText}>
              We never store your private information
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  skipButton: {
    padding: spacing.sm,
  },
  skipText: {
    fontSize: typography.fontSize.md,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  description: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.md,
  },
  walletList: {
    marginBottom: spacing.xl,
  },
  walletOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  walletInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  walletIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  walletDetails: {
    flex: 1,
  },
  walletName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  walletDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  infoSection: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  infoText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
    flex: 1,
  },
});

export default ConnectWalletScreen;