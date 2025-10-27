import React from 'react';
import {View, StyleSheet, Animated, Easing} from 'react-native';
import {colors, spacing, borderRadius} from '../theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius: defaultBorderRadius = borderRadius.md,
  style,
}) => {
  const animatedValue = new Animated.Value(0);

  React.useEffect(() => {
    const createShimmerAnimation = () => {
      animatedValue.setValue(0);
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => {
        createShimmerAnimation();
      });
    };

    createShimmerAnimation();
  }, [animatedValue]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, 100],
  });

  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius: defaultBorderRadius,
        },
        style,
      ]}>
      <Animated.View
        style={[
          styles.shimmer,
          {
            transform: [{translateX}],
          },
        ]}
      />
    </View>
  );
};

export const PortfolioSkeleton: React.FC = () => (
  <View style={styles.container}>
    {/* Portfolio Card Skeleton */}
    <View style={styles.portfolioCard}>
      <Skeleton width="40%" height={16} style={styles.marginBottom} />
      <Skeleton width="60%" height={32} style={styles.marginBottom} />
      <View style={styles.row}>
        <Skeleton width={80} height={32} />
        <Skeleton width={80} height={32} />
      </View>
    </View>

    {/* Quick Actions Skeleton */}
    <View style={styles.quickActions}>
      {[1, 2, 3].map((item) => (
        <View key={item} style={styles.actionItem}>
          <Skeleton width={56} height={56} borderRadius={borderRadius.xl} />
          <Skeleton width={60} height={12} style={styles.marginTop} />
        </View>
      ))}
    </View>

    {/* Assets List Skeleton */}
    <View style={styles.section}>
      <Skeleton width="30%" height={20} style={styles.marginBottom} />
      {[1, 2, 3].map((item) => (
        <View key={item} style={styles.assetItem}>
          <View style={styles.assetLeft}>
            <Skeleton width={40} height={40} borderRadius={borderRadius.lg} />
            <View style={styles.assetInfo}>
              <Skeleton width={80} height={16} style={styles.marginBottom} />
              <Skeleton width={60} height={12} />
            </View>
          </View>
          <View style={styles.assetRight}>
            <Skeleton width={60} height={16} style={styles.marginBottom} />
            <Skeleton width={40} height={12} />
          </View>
        </View>
      ))}
    </View>
  </View>
);

export const HeirListSkeleton: React.FC = () => (
  <View style={styles.container}>
    {/* Stats Skeleton */}
    <View style={styles.statsContainer}>
      {[1, 2, 3].map((item) => (
        <View key={item} style={styles.statItem}>
          <Skeleton width={30} height={24} style={styles.marginBottom} />
          <Skeleton width={50} height={12} />
        </View>
      ))}
    </View>

    {/* Heir Items Skeleton */}
    {[1, 2, 3].map((item) => (
      <View key={item} style={styles.heirItem}>
        <View style={styles.heirHeader}>
          <Skeleton width={120} height={18} />
          <Skeleton width={60} height={24} borderRadius={borderRadius.sm} />
        </View>
        <Skeleton width="80%" height={12} style={styles.marginBottom} />
        <View style={styles.heirDetails}>
          <View style={styles.heirDetailItem}>
            <Skeleton width={40} height={10} style={styles.marginBottom} />
            <Skeleton width={30} height={14} />
          </View>
          <View style={styles.heirDetailItem}>
            <Skeleton width={40} height={10} style={styles.marginBottom} />
            <Skeleton width={50} height={14} />
          </View>
        </View>
      </View>
    ))}
  </View>
);

export const TransactionSkeleton: React.FC = () => (
  <View style={styles.container}>
    {[1, 2, 3, 4, 5].map((item) => (
      <View key={item} style={styles.transactionItem}>
        <View style={styles.transactionLeft}>
          <Skeleton width={40} height={40} borderRadius={borderRadius.lg} />
          <View style={styles.transactionInfo}>
            <Skeleton width={100} height={16} style={styles.marginBottom} />
            <Skeleton width={80} height={12} />
          </View>
        </View>
        <View style={styles.transactionRight}>
          <Skeleton width={60} height={16} style={styles.marginBottom} />
          <Skeleton width={40} height={12} />
        </View>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  skeleton: {
    backgroundColor: colors.surfaceVariant,
    overflow: 'hidden',
  },
  shimmer: {
    flex: 1,
    backgroundColor: colors.background,
    opacity: 0.3,
  },
  portfolioCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.xl,
  },
  actionItem: {
    alignItems: 'center',
  },
  section: {
    marginBottom: spacing.xl,
  },
  assetItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  assetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  assetInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  assetRight: {
    alignItems: 'flex-end',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  heirItem: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  heirHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  heirDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  heirDetailItem: {
    alignItems: 'center',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  marginBottom: {
    marginBottom: spacing.xs,
  },
  marginTop: {
    marginTop: spacing.xs,
  },
});

export default Skeleton;