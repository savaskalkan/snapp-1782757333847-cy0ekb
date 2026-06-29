import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, {
  Path,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Circle,
  Rect,
  ClipPath,
  G,
} from 'react-native-svg';
import { Theme } from '../theme/AppTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface TokenHolding {
  symbol: string;
  name: string;
  amount: number;
  value: number;
  change: number;
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
}

interface Transaction {
  id: string;
  type: 'earn' | 'exchange' | 'receive' | 'send';
  title: string;
  subtitle: string;
  amount: number;
  time: string;
}

const TOKENS: TokenHolding[] = [
  { symbol: 'ZNT', name: 'Zenith Token', amount: 1240.5, value: 248.10, change: 12.4, color: '#6366F1', icon: 'diamond-outline' },
  { symbol: 'ZRD', name: 'Zenith Reward', amount: 320.0, value: 32.00, change: -2.1, color: '#8B5CF6', icon: 'star-outline' },
  { symbol: 'ZETH', name: 'Wrapped ETH', amount: 0.05, value: 180.50, change: 5.8, color: '#10B981', icon: 'logo-ethereum' },
];

const TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'earn', title: 'Tap Mining Reward', subtitle: 'Session #142 • 50 taps', amount: 12.50, time: '2h ago' },
  { id: '2', type: 'receive', title: 'Biorhythm Bonus', subtitle: 'Peak score achievement', amount: 25.00, time: '5h ago' },
  { id: '3', type: 'exchange', title: 'ZNT → ZETH', subtitle: 'Exchange • Rate 0.0002', amount: -100.00, time: 'Yesterday' },
  { id: '4', type: 'earn', title: 'Tap Mining Reward', subtitle: 'Session #141 • 88 taps', amount: 22.00, time: '2 days ago' },
  { id: '5', type: 'send', title: 'Transfer to Vault', subtitle: 'External wallet', amount: -50.00, time: '3 days ago' },
  { id: '6', type: 'earn', title: 'Daily Streak Bonus', subtitle: '7-day streak reward', amount: 50.00, time: '4 days ago' },
];

const CHART_POINTS = [180, 210, 195, 240, 220, 280, 260, 310, 290, 340, 320, 380, 365, 420, 410, 460];

// Mini sparkline chart
function generateSparklinePath(points: number[], width: number, height: number): string {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const stepX = width / (points.length - 1);

  return points
    .map((p, i) => {
      const x = i * stepX;
      const y = height - ((p - min) / range) * height;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

// Token holding row
const TokenRow = ({ token, anim, index }: { token: TokenHolding; anim: Animated.Value; index: number }) => {
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] });
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const isPositive = token.change >= 0;

  return (
    <Animated.View style={[styles.tokenRow, { transform: [{ translateX }], opacity }]}>
      <View style={[styles.tokenIcon, { backgroundColor: token.color + '20' }]}>
        <Ionicons name={token.icon} size={22} color={token.color} />
      </View>
      <View style={styles.tokenInfo}>
        <Text style={styles.tokenSymbol}>{token.symbol}</Text>
        <Text style={styles.tokenName}>{token.name}</Text>
      </View>
      <View style={styles.tokenAmounts}>
        <Text style={styles.tokenAmount}>{token.amount.toLocaleString()}</Text>
        <View style={styles.tokenValueRow}>
          <Text style={styles.tokenValue}>${token.value.toFixed(2)}</Text>
          <Text style={[styles.tokenChange, { color: isPositive ? Theme.colors.success : Theme.colors.error }]}>
            {isPositive ? '+' : ''}{token.change}%
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

// Transaction item
const TransactionItem = ({ tx, anim }: { tx: Transaction; anim: Animated.Value }) => {
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });

  const isPositive = tx.amount > 0;
  const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
    earn: 'flash',
    receive: 'arrow-down-circle',
    exchange: 'swap-horizontal',
    send: 'arrow-up-circle',
  };
  const colorMap: Record<string, string> = {
    earn: Theme.colors.success,
    receive: Theme.colors.info,
    exchange: Theme.colors.secondary,
    send: Theme.colors.error,
  };

  return (
    <Animated.View style={[styles.txItem, { opacity, transform: [{ translateY }] }]}>
      <View style={[styles.txIcon, { backgroundColor: colorMap[tx.type] + '20' }]}>
        <Ionicons name={iconMap[tx.type]} size={18} color={colorMap[tx.type]} />
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txTitle}>{tx.title}</Text>
        <Text style={styles.txSubtitle}>{tx.subtitle}</Text>
      </View>
      <View style={styles.txRight}>
        <Text style={[styles.txAmount, { color: isPositive ? Theme.colors.success : Theme.colors.error }]}>
          {isPositive ? '+' : ''}{tx.amount.toFixed(2)} ZNT
        </Text>
        <Text style={styles.txTime}>{tx.time}</Text>
      </View>
    </Animated.View>
  );
};

// Quick action button
const QuickAction = ({ icon, label, color, onPress, anim }: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
  anim: Animated.Value;
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const entranceScale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  const entranceOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.9, tension: 200, friction: 8, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 120, friction: 6, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: Animated.multiply(entranceScale, scaleAnim) }], opacity: entranceOpacity }}>
      <TouchableOpacity style={styles.quickAction} onPress={handlePress} activeOpacity={0.8}>
        <View style={[styles.quickActionIcon, { backgroundColor: color + '20' }]}>
          <Ionicons name={icon} size={24} color={color} />
        </View>
        <Text style={styles.quickActionLabel}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function WalletPage() {
  const totalValue = TOKENS.reduce((sum, t) => sum + t.value, 0);
  const totalZNT = TOKENS.find(t => t.symbol === 'ZNT')?.amount || 0;

  const headerAnim = useRef(new Animated.Value(0)).current;
  const heroAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;
  const tokensAnim = useRef(new Animated.Value(0)).current;
  const txAnim = useRef(new Animated.Value(0)).current;
  const chartAnim = useRef(new Animated.Value(0)).current;

  const heroScale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.parallel([
        Animated.spring(heroScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(heroAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      Animated.timing(actionsAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(chartAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(tokensAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(txAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
  }, []);

  const headerTranslate = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
  const heroOpacity = heroAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  const chartW = SCREEN_WIDTH - 80;
  const chartH = 60;
  const sparkPath = generateSparklinePath(CHART_POINTS, chartW, chartH);
  const areaPath = sparkPath + ` L ${chartW} ${chartH} L 0 ${chartH} Z`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { transform: [{ translateY: headerTranslate }], opacity: headerAnim }]}>
          <View>
            <Text style={styles.headerLabel}>WALLET</Text>
            <Text style={styles.headerTitle}>Your Portfolio</Text>
          </View>
          <TouchableOpacity style={styles.headerBtn} activeOpacity={0.7}>
            <Ionicons name="scan-outline" size={22} color={Theme.colors.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Hero balance card */}
        <Animated.View style={[styles.heroCard, { opacity: heroOpacity, transform: [{ scale: heroScale }] }]}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <SvgLinearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#6366F1" stopOpacity="1" />
                <Stop offset="0.5" stopColor="#8B5CF6" stopOpacity="1" />
                <Stop offset="1" stopColor="#7C3AED" stopOpacity="1" />
              </SvgLinearGradient>
              <SvgLinearGradient id="heroShimmer" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.15" />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </SvgLinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" rx="24" fill="url(#heroGrad)" />
            <Rect x="0" y="0" width="100%" height="50%" rx="24" fill="url(#heroShimmer)" />
            <Circle cx="85%" cy="20%" r="70" fill="rgba(255,255,255,0.04)" />
            <Circle cx="15%" cy="80%" r="50" fill="rgba(255,255,255,0.04)" />
          </Svg>

          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>Total Portfolio Value</Text>
            <Text style={styles.heroValue}>${totalValue.toFixed(2)}</Text>
            <View style={styles.heroSubRow}>
              <View style={styles.zntBadge}>
                <Ionicons name="diamond" size={12} color="#A78BFA" />
                <Text style={styles.zntBadgeText}>{totalZNT.toFixed(2)} ZNT</Text>
              </View>
              <View style={styles.changeRow}>
                <Ionicons name="trending-up" size={14} color="#86EFAC" />
                <Text style={styles.changeText}>+18.3% this week</Text>
              </View>
            </View>

            {/* Mini sparkline */}
            <View style={styles.sparklineContainer}>
              <Svg width={chartW} height={chartH}>
                <Defs>
                  <SvgLinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#A78BFA" stopOpacity="0.4" />
                    <Stop offset="1" stopColor="#A78BFA" stopOpacity="0" />
                  </SvgLinearGradient>
                </Defs>
                <Path d={areaPath} fill="url(#areaGrad)" />
                <Path d={sparkPath} stroke="#C4B5FD" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          </View>
        </Animated.View>

        {/* Quick actions */}
        <Animated.View style={[styles.actionsRow, { opacity: actionsAnim }]}>
          <QuickAction icon="swap-horizontal" label="Exchange" color={Theme.colors.primary} onPress={() => {}} anim={actionsAnim} />
          <QuickAction icon="arrow-up" label="Send" color={Theme.colors.secondary} onPress={() => {}} anim={actionsAnim} />
          <QuickAction icon="arrow-down" label="Receive" color={Theme.colors.success} onPress={() => {}} anim={actionsAnim} />
          <QuickAction icon="ellipsis-horizontal" label="More" color={Theme.colors.textSecondary} onPress={() => {}} anim={actionsAnim} />
        </Animated.View>

        {/* Portfolio breakdown */}
        <Animated.View style={[styles.section, { opacity: tokensAnim }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Holdings</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.tokensCard}>
            {TOKENS.map((token, i) => (
              <TokenRow key={token.symbol} token={token} anim={tokensAnim} index={i} />
            ))}
          </View>
        </Animated.View>

        {/* Stats row */}
        <Animated.View style={[styles.statsRow, { opacity: txAnim }]}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>1,240</Text>
            <Text style={styles.statLabel}>Total Earned</Text>
            <Ionicons name="flash" size={14} color={Theme.colors.success} style={{ marginTop: 2 }} />
          </View>
          <View style={[styles.statCard, { borderColor: Theme.colors.secondary + '30' }]}>
            <Text style={styles.statValue}>142</Text>
            <Text style={styles.statLabel}>Sessions</Text>
            <Ionicons name="hand-left" size={14} color={Theme.colors.secondary} style={{ marginTop: 2 }} />
          </View>
          <View style={[styles.statCard, { borderColor: Theme.colors.warning + '30' }]}>
            <Text style={styles.statValue}>7</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
            <Ionicons name="flame" size={14} color={Theme.colors.warning} style={{ marginTop: 2 }} />
          </View>
        </Animated.View>

        {/* Transactions */}
        <Animated.View style={[styles.section, { opacity: txAnim }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transactions</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.txCard}>
            {TRANSACTIONS.map((tx, i) => (
              <TransactionItem key={tx.id} tx={tx} anim={txAnim} />
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  contentContainer: {
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerLabel: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.accent,
    letterSpacing: 2,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.elevation.sm,
  },
  heroCard: {
    marginHorizontal: 24,
    borderRadius: 24,
    height: 220,
    marginBottom: 20,
    overflow: 'hidden',
    ...Theme.elevation.xl,
  },
  heroContent: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  heroLabel: {
    fontSize: Theme.typography.fontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: Theme.typography.fontWeight.medium,
    letterSpacing: 0.5,
  },
  heroValue: {
    fontSize: 42,
    fontWeight: Theme.typography.fontWeight.extrabold,
    color: '#FFFFFF',
    marginTop: 4,
  },
  heroSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  zntBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: Theme.borderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  zntBadgeText: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: '#FFFFFF',
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changeText: {
    fontSize: Theme.typography.fontSize.sm,
    color: '#86EFAC',
    fontWeight: Theme.typography.fontWeight.medium,
  },
  sparklineContainer: {
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 24,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    paddingVertical: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.sm,
  },
  quickAction: {
    alignItems: 'center',
    gap: 8,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionLabel: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.textSecondary,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
  },
  seeAll: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.fontWeight.medium,
  },
  tokensCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    overflow: 'hidden',
    ...Theme.elevation.sm,
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.divider,
  },
  tokenIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tokenInfo: {
    flex: 1,
  },
  tokenSymbol: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  tokenName: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textMuted,
  },
  tokenAmounts: {
    alignItems: 'flex-end',
  },
  tokenAmount: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  tokenValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tokenValue: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textSecondary,
  },
  tokenChange: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.xs,
  },
  statValue: {
    fontSize: Theme.typography.fontSize.xxl,
    fontWeight: Theme.typography.fontWeight.extrabold,
    color: Theme.colors.text,
  },
  statLabel: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  txCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    overflow: 'hidden',
    ...Theme.elevation.sm,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.divider,
  },
  txIcon: {
    width: 38,
    height: 38,
    borderRadius: Theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  txSubtitle: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
    marginBottom: 2,
  },
  txTime: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
});
