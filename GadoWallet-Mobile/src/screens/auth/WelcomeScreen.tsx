import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {colors, spacing, typography, borderRadius} from '../../theme';
import {ScreenProps} from '../../types/navigation';

const {width, height} = Dimensions.get('window');

const WelcomeScreen: React.FC<ScreenProps<'Welcome'>> = ({navigation}) => {
  const handleGetStarted = () => {
    navigation.navigate('ConnectWallet');
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.gradient}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Icon name="account-balance-wallet" size={80} color={colors.textInverse} />
          </View>
          <Text style={styles.title}>GadoWallet</Text>
          <Text style={styles.subtitle}>Secure Digital Asset Inheritance</Text>
        </View>

        {/* Features Section */}
        <View style={styles.featuresContainer}>
          <View style={styles.feature}>
            <Icon name="security" size={32} color={colors.secondary} />
            <Text style={styles.featureTitle}>Secure Inheritance</Text>
            <Text style={styles.featureDescription}>
              Protect your digital assets with smart contract-based inheritance
            </Text>
          </View>
          
          <View style={styles.feature}>
            <Icon name="family-restroom" size={32} color={colors.secondary} />
            <Text style={styles.featureTitle}>Manage Heirs</Text>
            <Text style={styles.featureDescription}>
              Easily add and manage beneficiaries for your crypto assets
            </Text>
          </View>
          
          <View style={styles.feature}>
            <Icon name="schedule" size={32} color={colors.secondary} />
            <Text style={styles.featureTitle}>Activity Tracking</Text>
            <Text style={styles.featureDescription}>
              Automated monitoring with customizable inactivity periods
            </Text>
          </View>
        </View>

        {/* CTA Section */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity style={styles.getStartedButton} onPress={handleGetStarted}>
            <Text style={styles.getStartedText}>Get Started</Text>
            <Icon name="arrow-forward" size={24} color={colors.textInverse} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.demoButton} 
            onPress={() => navigation.navigate('UXDemo')}>
            <Text style={styles.demoText}>View UX Demo</Text>
            <Icon name="play-circle-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          
          <Text style={styles.disclaimer}>
            Powered by Solana blockchain technology
          </Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.xl,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textInverse,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.medium,
    color: colors.textInverse,
    textAlign: 'center',
    opacity: 0.9,
  },
  featuresContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  feature: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  featureTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textInverse,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: typography.fontSize.md,
    color: colors.textInverse,
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.md,
  },
  ctaContainer: {
    paddingBottom: spacing.xl,
  },
  getStartedButton: {
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  getStartedText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textInverse,
    marginRight: spacing.sm,
  },
  demoButton: {
    backgroundColor: colors.textInverse,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.secondary,
  },
  demoText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary,
    marginRight: spacing.sm,
  },
  disclaimer: {
    fontSize: typography.fontSize.sm,
    color: colors.textInverse,
    textAlign: 'center',
    opacity: 0.7,
  },
});

export default WelcomeScreen;