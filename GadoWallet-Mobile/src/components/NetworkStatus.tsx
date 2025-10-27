import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Animated} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import {colors, spacing, typography, borderRadius} from '../theme';
import UXService from '../services/UXService';

interface NetworkStatusProps {
  showOnline?: boolean;
  autoHide?: boolean;
  autoHideDuration?: number;
}

const NetworkStatus: React.FC<NetworkStatusProps> = ({
  showOnline = false,
  autoHide = true,
  autoHideDuration = 3000,
}) => {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [networkType, setNetworkType] = useState<string>('unknown');
  const [showBanner, setShowBanner] = useState(false);
  const slideAnim = React.useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const wasConnected = isConnected;
      const nowConnected = state.isConnected;
      
      setIsConnected(nowConnected);
      setNetworkType(state.type);
      
      // Show banner on connection change
      if (wasConnected !== null && wasConnected !== nowConnected) {
        setShowBanner(true);
        
        // Haptic feedback
        if (nowConnected) {
          UXService.success();
        } else {
          UXService.error();
        }
        
        // Auto hide for online status if enabled
        if (autoHide && nowConnected && !showOnline) {
          setTimeout(() => {
            setShowBanner(false);
          }, autoHideDuration);
        }
      } else if (wasConnected === null && nowConnected !== null) {
        // Initial state, show if offline or if showOnline is true
        setShowBanner(!nowConnected || showOnline);
        
        if (showOnline && autoHide && nowConnected) {
          setTimeout(() => {
            setShowBanner(false);
          }, autoHideDuration);
        }
      }
    });

    return () => unsubscribe();
  }, [isConnected, showOnline, autoHide, autoHideDuration]);

  useEffect(() => {
    if (showBanner) {
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(slideAnim, {
        toValue: -100,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }
  }, [showBanner, slideAnim]);

  const getBannerStyle = () => {
    if (isConnected === null) return styles.unknownBanner;
    return isConnected ? styles.onlineBanner : styles.offlineBanner;
  };

  const getBannerText = () => {
    if (isConnected === null) return 'Checking connection...';
    if (isConnected) {
      return `Connected via ${networkType.toUpperCase()}`;
    }
    return 'No internet connection';
  };

  const getStatusIcon = () => {
    if (isConnected === null) return '⚡';
    return isConnected ? '✅' : '❌';
  };

  if (!showBanner) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        getBannerStyle(),
        {
          transform: [{translateY: slideAnim}],
        },
      ]}>
      <View style={styles.content}>
        <Text style={styles.icon}>{getStatusIcon()}</Text>
        <Text style={styles.text}>{getBannerText()}</Text>
      </View>
    </Animated.View>
  );
};

// Hook for network status
export const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [networkType, setNetworkType] = useState<string>('unknown');
  const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
      setNetworkType(state.type);
      setIsInternetReachable(state.isInternetReachable);
    });

    return () => unsubscribe();
  }, []);

  return {
    isConnected,
    networkType,
    isInternetReachable,
    isOnline: isConnected === true,
    isOffline: isConnected === false,
  };
};

// Higher-order component for offline handling
export const withNetworkStatus = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) => {
  return (props: P) => {
    const {isOffline} = useNetworkStatus();

    if (isOffline) {
      return (
        <View style={styles.offlineContainer}>
          <Text style={styles.offlineTitle}>You're offline</Text>
          <Text style={styles.offlineMessage}>
            Please check your internet connection and try again.
          </Text>
        </View>
      );
    }

    return <WrappedComponent {...props} />;
  };
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: 50, // Account for status bar
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    shadowColor: colors.textSecondary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  text: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.white,
  },
  onlineBanner: {
    backgroundColor: colors.success,
  },
  offlineBanner: {
    backgroundColor: colors.error,
  },
  unknownBanner: {
    backgroundColor: colors.warning,
  },
  
  // Offline container styles
  offlineContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  offlineTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  offlineMessage: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default NetworkStatus;