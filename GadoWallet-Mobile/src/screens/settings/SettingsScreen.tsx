import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useNavigation, ParamListBase} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

import {colors, spacing, typography, borderRadius, shadows} from '../../theme';
import {SettingsStackScreenProps} from '../../types/navigation';
import {useWallet} from '../../providers/WalletProvider';

const SettingsScreen: React.FC<SettingsStackScreenProps<'Settings'>> = ({
  navigation: stackNavigation,
}) => {
  const rootNavigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const {connected, disconnect, walletName, publicKey} = useWallet();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [biometricEnabled, setBiometricEnabled] = React.useState(false);

  const handleDisconnectWallet = () => {
    Alert.alert(
      'Disconnect Wallet',
      'Are you sure you want to disconnect your wallet?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: () => {
            disconnect();
            Alert.alert('Success', 'Wallet disconnected successfully');
          },
        },
      ],
    );
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  const settingSections = [
    {
      title: 'Account',
      items: [
        {
          icon: 'account-circle',
          title: 'Profile',
          subtitle: 'Manage your profile information',
          onPress: () => Alert.alert('Profile', 'Profile management coming soon'),
        },
        {
          icon: 'account-balance-wallet',
          title: 'Wallet Connection',
          subtitle: connected
            ? `Connected: ${walletName || 'Unknown'}`
            : 'Not connected',
          onPress: connected
            ? handleDisconnectWallet
            : () => rootNavigation.navigate('ConnectWallet'),
          rightElement: connected ? (
            <View style={styles.connectedIndicator}>
              <View style={styles.connectedDot} />
              <Text style={styles.connectedText}>Connected</Text>
            </View>
          ) : null,
        },
      ],
    },
    {
      title: 'Security',
      items: [
        {
          icon: 'security',
          title: 'Security Settings',
          subtitle: 'Manage security preferences',
          onPress: () => stackNavigation.navigate('Security'),
        },
        {
          icon: 'fingerprint',
          title: 'Biometric Authentication',
          subtitle: 'Use fingerprint or face ID',
          rightElement: (
            <Switch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              trackColor={{false: colors.border, true: colors.primary + '40'}}
              thumbColor={biometricEnabled ? colors.primary : colors.textSecondary}
            />
          ),
        },
        {
          icon: 'vpn-key',
          title: 'Recovery Phrase',
          subtitle: 'Backup your wallet recovery phrase',
          onPress: () => Alert.alert('Recovery', 'Recovery phrase management coming soon'),
        },
      ],
    },
    {
      title: 'Notifications',
      items: [
        {
          icon: 'notifications',
          title: 'Push Notifications',
          subtitle: 'Receive important updates',
          rightElement: (
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{false: colors.border, true: colors.primary + '40'}}
              thumbColor={notificationsEnabled ? colors.primary : colors.textSecondary}
            />
          ),
        },
        {
          icon: 'tune',
          title: 'Notification Settings',
          subtitle: 'Customize notification preferences',
          onPress: () => stackNavigation.navigate('Notifications'),
        },
      ],
    },
    {
      title: 'Inheritance',
      items: [
        {
          icon: 'people',
          title: 'Manage Heirs',
          subtitle: 'Add or remove inheritance heirs',
          onPress: () => rootNavigation.navigate('Main', {screen: 'Inheritance', params: {screen: 'ManageHeirs'}}),
        },
        {
          icon: 'schedule',
          title: 'Inactivity Settings',
          subtitle: 'Configure inheritance timing',
          onPress: () => rootNavigation.navigate('Main', {screen: 'Inheritance', params: {screen: 'InheritanceSettings'}}),
        },
        {
          icon: 'history',
          title: 'Inheritance History',
          subtitle: 'View inheritance activity',
          onPress: () => Alert.alert('History', 'Inheritance history coming soon'),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help',
          title: 'Help & FAQ',
          subtitle: 'Get help and find answers',
          onPress: () => Alert.alert('Help', 'Help center coming soon'),
        },
        {
          icon: 'feedback',
          title: 'Send Feedback',
          subtitle: 'Share your thoughts with us',
          onPress: () => Alert.alert('Feedback', 'Feedback form coming soon'),
        },
        {
          icon: 'info',
          title: 'About',
          subtitle: 'App version and information',
          onPress: () => stackNavigation.navigate('About'),
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Wallet Info Card */}
        {connected && publicKey && (
          <View style={styles.walletCard}>
            <View style={styles.walletInfo}>
              <Icon name="account-balance-wallet" size={24} color={colors.primary} />
              <View style={styles.walletDetails}>
                <Text style={styles.walletName}>{walletName || 'Connected Wallet'}</Text>
                <Text style={styles.walletAddress}>
                  {formatAddress(publicKey.toString())}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.copyButton}
              onPress={() => {
                // In a real app, copy to clipboard
                Alert.alert('Copied', 'Wallet address copied to clipboard');
              }}>
              <Icon name="content-copy" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Settings Sections */}
        {settingSections.map((section, sectionIndex) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={item.title}
                  style={[
                    styles.settingItem,
                    itemIndex === section.items.length - 1 && styles.settingItemLast,
                  ]}
                  onPress={item.onPress}>
                  <View style={styles.settingItemLeft}>
                    <View style={styles.settingIcon}>
                      <Icon name={item.icon} size={24} color={colors.primary} />
                    </View>
                    <View style={styles.settingContent}>
                      <Text style={styles.settingTitle}>{item.title}</Text>
                      <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                    </View>
                  </View>
                  <View style={styles.settingItemRight}>
                    {item.rightElement || (
                      <Icon name="chevron-right" size={24} color={colors.textSecondary} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>GadoWallet Mobile v1.0.0</Text>
          <Text style={styles.versionSubtext}>Built with ❤️ for Solana</Text>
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  walletCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  walletInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  walletDetails: {
    marginLeft: spacing.md,
    flex: 1,
  },
  walletName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  walletAddress: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    fontFamily: 'monospace',
  },
  copyButton: {
    padding: spacing.sm,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionContent: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingItemLast: {
    borderBottomWidth: 0,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  settingSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  settingItemRight: {
    marginLeft: spacing.md,
  },
  connectedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: spacing.xs,
  },
  connectedText: {
    fontSize: typography.fontSize.sm,
    color: colors.success,
    fontWeight: typography.fontWeight.medium,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  versionText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  versionSubtext: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
});

export default SettingsScreen;