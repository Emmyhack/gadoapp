import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Connection, clusterApiUrl} from '@solana/web3.js';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {colors, spacing, typography, borderRadius, shadows} from '../../theme';
import {InheritanceStackScreenProps} from '../../types/navigation';
import {useWallet} from '../../providers/WalletProvider';
import {GadoWalletService} from '../../services/GadoWalletService';

interface Heir {
  id: string;
  name: string;
  walletAddress: string;
  percentage: number;
  status: 'active' | 'pending' | 'inactive';
  addedDate: Date;
  lastActivity?: Date;
  type?: 'sol' | 'token';
  amount?: number;
  tokenMint?: string;
  inactivityPeriod?: number;
}

const ManageHeirsScreen: React.FC<InheritanceStackScreenProps<'ManageHeirs'>> = ({
  navigation,
}) => {
  const {connected, publicKey} = useWallet();
  const [heirs, setHeirs] = useState<Heir[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [inactivityPeriod, setInactivityPeriod] = useState(90); // days
  
  // Initialize Solana connection and GadoWallet service
  const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
  const gadoService = new GadoWalletService(connection);

  // Fetch real heir data from smart contract
  const fetchHeirs = async () => {
    if (!connected || !publicKey) {
      setHeirs([]);
      return;
    }

    try {
      setLoading(true);
      const userProfile = await gadoService.getUserProfile(publicKey);
      
      if (!userProfile) {
        setHeirs([]);
        return;
      }

      // Transform smart contract data to UI format
      const transformedHeirs: Heir[] = [];
      
      // Process coin heirs
      if (userProfile.coinHeirs) {
        userProfile.coinHeirs.forEach((coinHeir: any, index: number) => {
          transformedHeirs.push({
            id: `coin_${index}`,
            name: `Heir ${index + 1}`, // You might want to store names off-chain
            walletAddress: coinHeir.heirPublicKey.toString(),
            percentage: Math.round((coinHeir.amount / 1000000000) * 100), // Convert lamports to SOL percentage
            status: coinHeir.claimed ? 'inactive' : 'active',
            addedDate: new Date(), // Smart contract doesn't store this, could be derived from transaction history
            type: 'sol',
            amount: coinHeir.amount,
            inactivityPeriod: coinHeir.inactivityPeriodSeconds / (24 * 60 * 60), // Convert to days
          });
        });
      }

      // Process token heirs
      if (userProfile.tokenHeirs) {
        userProfile.tokenHeirs.forEach((tokenHeir: any, index: number) => {
          transformedHeirs.push({
            id: `token_${index}`,
            name: `Token Heir ${index + 1}`,
            walletAddress: tokenHeir.heirPublicKey.toString(),
            percentage: 0, // Token heirs don't have percentage, they have fixed amounts
            status: tokenHeir.claimed ? 'inactive' : 'active',
            addedDate: new Date(),
            type: 'token',
            amount: tokenHeir.amount,
            tokenMint: tokenHeir.tokenMint.toString(),
            inactivityPeriod: tokenHeir.inactivityPeriodSeconds / (24 * 60 * 60),
          });
        });
      }

      setHeirs(transformedHeirs);
    } catch (error) {
      console.error('Error fetching heirs:', error);
      // If user profile doesn't exist, show empty state
      setHeirs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeirs();
  }, [connected, publicKey]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHeirs();
    setRefreshing(false);
  };

  const handleAddHeir = () => {
    navigation.navigate('AddHeir', {});
  };

  const handleHeirPress = (heir: Heir) => {
    navigation.navigate('HeirDetails', {heirId: heir.id});
  };

  const handleRemoveHeir = (heirId: string) => {
    Alert.alert(
      'Remove Heir',
      'Are you sure you want to remove this heir? This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setHeirs(prev => prev.filter(heir => heir.id !== heirId));
          },
        },
      ],
    );
  };

  const getTotalPercentage = () => {
    return heirs.reduce((total, heir) => total + heir.percentage, 0);
  };

  const getStatusColor = (status: Heir['status']) => {
    switch (status) {
      case 'active':
        return colors.success;
      case 'pending':
        return colors.warning;
      case 'inactive':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusText = (status: Heir['status']) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'pending':
        return 'Pending';
      case 'inactive':
        return 'Inactive';
      default:
        return 'Unknown';
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!connected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.disconnectedContainer}>
          <Icon name="people-outline" size={64} color={colors.textSecondary} />
          <Text style={styles.disconnectedTitle}>Wallet Not Connected</Text>
          <Text style={styles.disconnectedDescription}>
            Connect your wallet to manage heirs
          </Text>
        </View>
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
        {/* Header Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{heirs.length}</Text>
            <Text style={styles.statLabel}>Total Heirs</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{getTotalPercentage()}%</Text>
            <Text style={styles.statLabel}>Allocated</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{inactivityPeriod}</Text>
            <Text style={styles.statLabel}>Days Inactive</Text>
          </View>
        </View>

        {/* Allocation Warning */}
        {getTotalPercentage() !== 100 && (
          <View style={styles.warningContainer}>
            <Icon name="warning" size={20} color={colors.warning} />
            <Text style={styles.warningText}>
              {getTotalPercentage() > 100
                ? 'Total allocation exceeds 100%. Please adjust heir percentages.'
                : `${100 - getTotalPercentage()}% of your assets are unallocated.`}
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.addHeirButton} onPress={handleAddHeir}>
            <Icon name="person-add" size={20} color={colors.white} />
            <Text style={styles.addHeirButtonText}>Add Heir</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate('InheritanceSettings')}>
            <Icon name="settings" size={20} color={colors.primary} />
            <Text style={styles.settingsButtonText}>Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Heirs List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Heirs</Text>
          
          {heirs.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="people-outline" size={64} color={colors.textSecondary} />
              <Text style={styles.emptyStateTitle}>No Heirs Added</Text>
              <Text style={styles.emptyStateDescription}>
                Add heirs to ensure your digital assets are inherited according to your wishes.
              </Text>
              <TouchableOpacity style={styles.emptyStateButton} onPress={handleAddHeir}>
                <Text style={styles.emptyStateButtonText}>Add Your First Heir</Text>
              </TouchableOpacity>
            </View>
          ) : (
            heirs.map((heir) => (
              <TouchableOpacity
                key={heir.id}
                style={styles.heirItem}
                onPress={() => handleHeirPress(heir)}>
                <View style={styles.heirInfo}>
                  <View style={styles.heirHeader}>
                    <Text style={styles.heirName}>{heir.name}</Text>
                    <View style={styles.heirActions}>
                      <View
                        style={[
                          styles.statusBadge,
                          {backgroundColor: getStatusColor(heir.status) + '20'},
                        ]}>
                        <Text
                          style={[
                            styles.statusText,
                            {color: getStatusColor(heir.status)},
                          ]}>
                          {getStatusText(heir.status)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => handleRemoveHeir(heir.id)}>
                        <Icon name="more-vert" size={20} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  
                  <Text style={styles.heirAddress}>
                    {formatAddress(heir.walletAddress)}
                  </Text>
                  
                  <View style={styles.heirDetails}>
                    <View style={styles.heirDetailItem}>
                      <Text style={styles.heirDetailLabel}>Allocation</Text>
                      <Text style={styles.heirDetailValue}>{heir.percentage}%</Text>
                    </View>
                    <View style={styles.heirDetailItem}>
                      <Text style={styles.heirDetailLabel}>Added</Text>
                      <Text style={styles.heirDetailValue}>
                        {formatDate(heir.addedDate)}
                      </Text>
                    </View>
                    {heir.lastActivity && (
                      <View style={styles.heirDetailItem}>
                        <Text style={styles.heirDetailLabel}>Last Activity</Text>
                        <Text style={styles.heirDetailValue}>
                          {formatDate(heir.lastActivity)}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
                
                <View style={styles.percentageIndicator}>
                  <View
                    style={[
                      styles.percentageBar,
                      {width: `${Math.min(heir.percentage, 100)}%`},
                    ]}
                  />
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Information Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>How Inheritance Works</Text>
          <View style={styles.infoItem}>
            <Icon name="schedule" size={20} color={colors.primary} />
            <Text style={styles.infoText}>
              After {inactivityPeriod} days of inactivity, heirs can claim their inheritance
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="security" size={20} color={colors.primary} />
            <Text style={styles.infoText}>
              Smart contracts ensure secure and automatic distribution
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Icon name="verified" size={20} color={colors.primary} />
            <Text style={styles.infoText}>
              Heirs must verify their identity to claim inheritance
            </Text>
          </View>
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    margin: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warning + '10',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  warningText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.warning,
    marginLeft: spacing.sm,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  addHeirButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  addHeirButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    gap: spacing.sm,
  },
  settingsButtonText: {
    color: colors.primary,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  emptyStateTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  emptyStateDescription: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  emptyStateButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
  },
  emptyStateButtonText: {
    color: colors.white,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
  heirItem: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  heirInfo: {
    marginBottom: spacing.md,
  },
  heirHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  heirName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    flex: 1,
  },
  heirActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
  removeButton: {
    padding: spacing.xs,
  },
  heirAddress: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    fontFamily: 'monospace',
    marginBottom: spacing.md,
  },
  heirDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heirDetailItem: {
    alignItems: 'center',
  },
  heirDetailLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  heirDetailValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
  },
  percentageIndicator: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
  },
  percentageBar: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  infoSection: {
    backgroundColor: colors.surface,
    margin: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  infoTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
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
  },
});

export default ManageHeirsScreen;