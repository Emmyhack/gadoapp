import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

import {colors, spacing, typography, borderRadius, shadows} from '../theme';
import Button from '../components/Button';
import {useToast} from '../components/Toast';
import {PortfolioSkeleton, HeirListSkeleton, TransactionSkeleton} from '../components/Skeleton';
import {useNetworkStatus} from '../components/NetworkStatus';
import {useAccessibility} from '../services/AccessibilityService';
import {usePerformanceTracking} from '../services/PerformanceMonitor';
import UXService from '../services/UXService';

const UXDemoScreen: React.FC = () => {
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [skeletonType, setSkeletonType] = useState<'portfolio' | 'heirs' | 'transactions'>('portfolio');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const {showSuccess, showError, showWarning, showInfo} = useToast();
  const {isOnline, isOffline, networkType} = useNetworkStatus();
  const {
    accessibilityState,
    announceForAccessibility,
    getAccessibilityProps,
    shouldReduceMotion,
  } = useAccessibility();
  const {trackTiming, trackMemory, getReport} = usePerformanceTracking();

  const handleHapticDemo = (type: string) => {
    announceForAccessibility(`${type} haptic feedback activated`);
    
    switch (type) {
      case 'light':
        UXService.buttonPress();
        showInfo('Light Haptic', 'Light impact feedback');
        break;
      case 'success':
        UXService.success();
        showSuccess('Success Haptic', 'Success notification with haptic');
        break;
      case 'error':
        UXService.error();
        showError('Error Haptic', 'Error notification with haptic');
        break;
      case 'warning':
        UXService.warning();
        showWarning('Warning Haptic', 'Warning notification with haptic');
        break;
      case 'heavy':
        UXService.heavyImpact();
        showInfo('Heavy Impact', 'Heavy impact for important actions');
        break;
    }
  };

  const handleToastDemo = (type: string) => {
    switch (type) {
      case 'success':
        showSuccess('Success!', 'Operation completed successfully', {
          label: 'View Details',
          onPress: () => Alert.alert('Action', 'Toast action pressed!'),
        });
        break;
      case 'error':
        showError('Error Occurred', 'Something went wrong. Please try again.');
        break;
      case 'warning':
        showWarning('Warning', 'Please review your settings before continuing.');
        break;
      case 'info':
        showInfo('Information', 'Here is some useful information for you.');
        break;
    }
  };

  const handleSkeletonDemo = () => {
    setShowSkeleton(true);
    announceForAccessibility('Loading skeleton demonstration started');
    
    setTimeout(() => {
      setShowSkeleton(false);
      announceForAccessibility('Loading skeleton demonstration completed');
    }, 3000);
  };

  const handlePerformanceDemo = async () => {
    const endTiming = trackTiming('demo_operation');
    trackMemory('demo_start');
    
    setLoading(true);
    announceForAccessibility('Performance demonstration started');
    
    // Simulate some work
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setLoading(false);
    endTiming();
    trackMemory('demo_end');
    
    const report = getReport();
    announceForAccessibility('Performance demonstration completed');
    
    Alert.alert(
      'Performance Report',
      `Average load time: ${report.summary.averageLoadTime}ms\nTotal metrics: ${report.summary.totalMetrics}`,
      [{text: 'OK', onPress: () => {}}]
    );
  };

  const handleAccessibilityDemo = () => {
    const state = accessibilityState;
    const status = [
      `Screen Reader: ${state.isScreenReaderEnabled ? 'On' : 'Off'}`,
      `Reduce Motion: ${state.isReduceMotionEnabled ? 'On' : 'Off'}`,
      `Reduce Transparency: ${state.isReduceTransparencyEnabled ? 'On' : 'Off'}`,
      `Invert Colors: ${state.isInvertColorsEnabled ? 'On' : 'Off'}`,
    ].join('\n');

    Alert.alert('Accessibility Status', status);
    announceForAccessibility('Accessibility status displayed');
  };

  const renderSkeletonDemo = () => {
    if (!showSkeleton) return null;

    switch (skeletonType) {
      case 'portfolio':
        return <PortfolioSkeleton />;
      case 'heirs':
        return <HeirListSkeleton />;
      case 'transactions':
        return <TransactionSkeleton />;
      default:
        return <PortfolioSkeleton />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView ref={scrollViewRef} style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>UX Enhancement Demo</Text>
          <Text style={styles.subtitle}>
            Explore all the enhanced user experience features
          </Text>
        </View>

        {/* Network Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Network Status</Text>
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Icon 
                name={isOnline ? 'wifi' : 'wifi-off'} 
                size={24} 
                color={isOnline ? colors.success : colors.error} 
              />
              <Text style={styles.statusText}>
                {isOnline ? 'Online' : 'Offline'} - {networkType}
              </Text>
            </View>
          </View>
        </View>

        {/* Haptic Feedback Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Haptic Feedback</Text>
          <View style={styles.buttonGrid}>
            <Button
              title="Light Touch"
              variant="outline"
              size="small"
              onPress={() => handleHapticDemo('light')}
              {...getAccessibilityProps('Light haptic feedback', 'Tap to feel light touch feedback')}
            />
            <Button
              title="Success"
              variant="primary"
              size="small"
              onPress={() => handleHapticDemo('success')}
              {...getAccessibilityProps('Success haptic feedback', 'Tap to feel success feedback')}
            />
            <Button
              title="Error"
              variant="danger"
              size="small"
              onPress={() => handleHapticDemo('error')}
              {...getAccessibilityProps('Error haptic feedback', 'Tap to feel error feedback')}
            />
            <Button
              title="Warning"
              variant="secondary"
              size="small"
              onPress={() => handleHapticDemo('warning')}
              {...getAccessibilityProps('Warning haptic feedback', 'Tap to feel warning feedback')}
            />
            <Button
              title="Heavy Impact"
              variant="ghost"
              size="small"
              onPress={() => handleHapticDemo('heavy')}
              {...getAccessibilityProps('Heavy impact feedback', 'Tap to feel heavy impact')}
            />
          </View>
        </View>

        {/* Toast Notifications Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Toast Notifications</Text>
          <View style={styles.buttonGrid}>
            <Button
              title="Success Toast"
              variant="primary"
              size="small"
              onPress={() => handleToastDemo('success')}
              {...getAccessibilityProps('Show success toast', 'Displays a success notification')}
            />
            <Button
              title="Error Toast"
              variant="danger"
              size="small"
              onPress={() => handleToastDemo('error')}
              {...getAccessibilityProps('Show error toast', 'Displays an error notification')}
            />
            <Button
              title="Warning Toast"
              variant="secondary"
              size="small"
              onPress={() => handleToastDemo('warning')}
              {...getAccessibilityProps('Show warning toast', 'Displays a warning notification')}
            />
            <Button
              title="Info Toast"
              variant="outline"
              size="small"
              onPress={() => handleToastDemo('info')}
              {...getAccessibilityProps('Show info toast', 'Displays an information notification')}
            />
          </View>
        </View>

        {/* Skeleton Loading Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Loading Skeletons</Text>
          
          <View style={styles.skeletonControls}>
            <Text style={styles.label}>Skeleton Type:</Text>
            <View style={styles.buttonRow}>
              <Button
                title="Portfolio"
                variant={skeletonType === 'portfolio' ? 'primary' : 'outline'}
                size="small"
                onPress={() => setSkeletonType('portfolio')}
                {...getAccessibilityProps('Portfolio skeleton', 'Shows portfolio loading skeleton')}
              />
              <Button
                title="Heirs"
                variant={skeletonType === 'heirs' ? 'primary' : 'outline'}
                size="small"
                onPress={() => setSkeletonType('heirs')}
                {...getAccessibilityProps('Heirs skeleton', 'Shows heir list loading skeleton')}
              />
              <Button
                title="Transactions"
                variant={skeletonType === 'transactions' ? 'primary' : 'outline'}
                size="small"
                onPress={() => setSkeletonType('transactions')}
                {...getAccessibilityProps('Transactions skeleton', 'Shows transaction loading skeleton')}
              />
            </View>
          </View>

          <Button
            title="Show Skeleton (3s)"
            variant="secondary"
            fullWidth
            onPress={handleSkeletonDemo}
            disabled={showSkeleton}
            {...getAccessibilityProps('Demonstrate loading skeleton', 'Shows skeleton loading animation for 3 seconds')}
          />

          {renderSkeletonDemo()}
        </View>

        {/* Button Variants Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Button Variants</Text>
          <View style={styles.buttonColumn}>
            <Button
              title="Primary Button"
              variant="primary"
              icon={<Icon name="star" size={20} color={colors.white} />}
              {...getAccessibilityProps('Primary button with star icon', 'Main action button')}
            />
            <Button
              title="Secondary Button"
              variant="secondary"
              icon={<Icon name="favorite" size={20} color={colors.white} />}
              iconPosition="right"
              {...getAccessibilityProps('Secondary button with heart icon', 'Secondary action button')}
            />
            <Button
              title="Outline Button"
              variant="outline"
              {...getAccessibilityProps('Outline button', 'Outlined button style')}
            />
            <Button
              title="Ghost Button"
              variant="ghost"
              {...getAccessibilityProps('Ghost button', 'Minimal button style')}
            />
            <Button
              title="Loading Button"
              variant="primary"
              loading={loading}
              {...getAccessibilityProps('Loading button', 'Button with loading state')}
            />
            <Button
              title="Disabled Button"
              variant="primary"
              disabled
              {...getAccessibilityProps('Disabled button', 'Button in disabled state')}
            />
          </View>
        </View>

        {/* Performance Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Monitoring</Text>
          <Button
            title="Run Performance Test"
            variant="secondary"
            fullWidth
            loading={loading}
            onPress={handlePerformanceDemo}
            {...getAccessibilityProps('Run performance test', 'Demonstrates performance monitoring capabilities')}
          />
        </View>

        {/* Accessibility Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accessibility Features</Text>
          
          <View style={styles.accessibilityInfo}>
            <Text style={styles.infoText}>
              Motion Reduction: {shouldReduceMotion() ? 'Enabled' : 'Disabled'}
            </Text>
            <Text style={styles.infoText}>
              Screen Reader: {accessibilityState.isScreenReaderEnabled ? 'Active' : 'Inactive'}
            </Text>
          </View>

          <Button
            title="Check Accessibility Status"
            variant="outline"
            fullWidth
            onPress={handleAccessibilityDemo}
            {...getAccessibilityProps('Check accessibility status', 'Shows current accessibility settings')}
          />

          <Button
            title="Announce Test Message"
            variant="ghost"
            fullWidth
            onPress={() => {
              announceForAccessibility('This is a test announcement for screen readers');
              Alert.alert('Announcement', 'Test message announced for screen readers');
            }}
            {...getAccessibilityProps('Test announcement', 'Announces a test message for screen readers')}
          />
        </View>

        {/* Error Simulation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Error Handling</Text>
          <Button
            title="Simulate Network Error"
            variant="danger"
            fullWidth
            onPress={() => {
              showError(
                'Network Error',
                'Unable to connect to server. Please check your internet connection.',
                {
                  label: 'Retry',
                  onPress: () => showInfo('Retry', 'Retrying connection...'),
                }
              );
            }}
            {...getAccessibilityProps('Simulate network error', 'Shows how network errors are handled')}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            🎯 All UX enhancements include haptic feedback, accessibility support, and performance optimization
          </Text>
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
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    color: colors.white,
    textAlign: 'center',
    opacity: 0.9,
  },
  section: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...shadows.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  buttonColumn: {
    gap: spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  skeletonControls: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  accessibilityInfo: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  infoText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  footer: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  footerText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default UXDemoScreen;