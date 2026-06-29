import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  TextInput,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme/AppTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ZNT_PRICE_USD = 0.0842;
const ZNT_PRICE_CHANGE = +5.23;

const PAIRS = [
  { from: 'ZNT', to: 'USD', rate: ZNT_PRICE_USD, icon: 'logo-usd', toSymbol: '$', toColor: '#10B981' },
  { from: 'ZNT', to: 'ETH', rate: 0.000048, icon: 'logo-bitcoin', toSymbol: 'Ξ', toColor: '#627EEA' },
  { from: 'ZNT', to: 'BTC', rate: 0.0000013, icon: 'logo-bitcoin', toSymbol: '₿', toColor: '#F7931A' },
];

const MARKET_DATA = [
  { label: 'Market Cap', value: '$2.4M', change: '+3.1%', up: true },
  { label: '24h Volume', value: '$184K', change: '+12.4%', up: true },
  { label: 'Circulating', value: '28.5M ZNT', change: null, up: true },
  { label: 'All-Time High', value: '$0.124', change: '-32%', up: false },
];

const MOCK_HISTORY = [
  { id: '1', type: 'swap', from: 'ZNT', to: 'USD', fromAmt: 500, toAmt: 42.1, time: '2m ago', status: 'completed' },
  { id: '2', type: 'swap', from: 'ZNT', to: 'ETH', fromAmt: 1000, toAmt: 0.048, time: '1h ago', status: 'completed' },
  { id: '3', type: 'swap', from: 'ZNT', to: 'USD', fromAmt: 250, toAmt: 21.05, time: '3h ago', status: 'completed' },
  { id: '4', type: 'swap', from: 'ZNT', to: 'BTC', fromAmt: 2000, toAmt: 0.0026, time: 'Yesterday', status: 'completed' },
  { id: '5', type: 'swap', from: 'ZNT', to: 'USD', fromAmt: 750, toAmt: 63.15, time: '2 days ago', status: 'completed' },
];

// Mini price chart bars (sparkline)
const CHART_BARS = [0.42, 0.55, 0.48, 0.62, 0.58, 0.71, 0.65, 0.78, 0.72, 0.84, 0.79, 0.92, 0.88, 1.0];

type ActiveTab = 'swap' | 'market' | 'history';

// Transaction row component (extracted to avoid hooks inside render)
const TxRow = ({ tx, anim }: { tx: typeof MOCK_HISTORY[0]; anim: Animated.Value }) => {
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });

  return (
    <Animated.View style={[styles.txRow, { opacity, transform: [{ translateX }] }]}>
      <View style={styles.txIconWrap}>
        <Ionicons name="swap-horizontal" size={18} color={Theme.colors.primary} />
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txTitle}>
          {tx.fromAmt.toLocaleString()} {tx.from} → {tx.to}
        </Text>
        <Text style={styles.txTime}>{tx.time}</Text>
      </View>
      <View style={styles.txRight}>
        <Text style={styles.txAmount}>
          +{tx.toAmt < 0.001 ? tx.toAmt.toFixed(6) : tx.toAmt.toFixed(2)} {tx.to}
        </Text>
        <View style={styles.txBadge}>
          <Text style={styles.txBadgeText}>Done</Text>
        </View>
      </View>
    </Animated.View>
  );
};

export default function ExchangePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('swap');
  const [selectedPair, setSelectedPair] = useState(0);
  const [fromAmount, setFromAmount] = useState('');
  const [swapping, setSwapping] = useState(false);
  const [swapSuccess, setSwapSuccess] = useState(false);
  const balance = 1240.5;

  const headerAnim = useRef(new Animated.Value(0)).current;
  const priceAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;
  const swapBtnScale = useRef(new Animated.Value(1)).current;
  const successAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorX = useRef(new Animated.Value(0)).current;
  const swapArrowRotate = useRef(new Animated.Value(0)).current;

  const TAB_WIDTH = (SCREEN_WIDTH - 48) / 3;

  useEffect(() => {
    Animated.stagger(100, [
      Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(priceAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const switchTab = useCallback((tab: ActiveTab) => {
    const idx = ['swap', 'market', 'history'].indexOf(tab);
    Animated.spring(tabIndicatorX, { toValue: idx * TAB_WIDTH, tension: 80, friction: 10, useNativeDriver: true }).start();
    setActiveTab(tab);
  }, [TAB_WIDTH]);

  const pair = PAIRS[selectedPair];
  const toAmount = fromAmount && !isNaN(Number(fromAmount))
    ? (Number(fromAmount) * pair.rate).toFixed(pair.to === 'USD' ? 4 : 8)
    : '';

  const handleSwap = useCallback(() => {
    if (!fromAmount || Number(fromAmount) <= 0 || Number(fromAmount) > balance) return;

    Animated.sequence([
      Animated.spring(swapBtnScale, { toValue: 0.93, tension: 200, friction: 8, useNativeDriver: true }),
      Animated.spring(swapBtnScale, { toValue: 1, tension: 120, friction: 6, useNativeDriver: true }),
    ]).start();

    Animated.timing(swapArrowRotate, { toValue: 1, duration: 500, useNativeDriver: true }).start(() => {
      swapArrowRotate.setValue(0);
    });

    setSwapping(true);
    setTimeout(() => {
      setSwapping(false);
      setSwapSuccess(true);
      Animated.spring(successAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }).start();
      setTimeout(() => {
        setSwapSuccess(false);
        successAnim.setValue(0);
        setFromAmount('');
      }, 2500);
    }, 1500);
  }, [fromAmount, balance]);

  const setMax = () => setFromAmount(balance.toFixed(2));

  const arrowSpin = swapArrowRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const headerTranslate = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-25, 0] });
  const priceScale = priceAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });

  const insufficient = fromAmount && Number(fromAmount) > balance;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animated.View style={[styles.header, { transform: [{ translateY: headerTranslate }], opacity: headerAnim }]}>
            <View>
              <Text style={styles.headerLabel}>EXCHANGE</Text>
              <Text style={styles.headerSub}>ZNT Markets</Text>
            </View>
            <View style={styles.liveTag}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Live</Text>
            </View>
          </Animated.View>

          {/* Price hero card */}
          <Animated.View style={[styles.priceCard, { transform: [{ scale: priceScale }], opacity: priceAnim }]}>
            <View style={styles.priceCardLeft}>
              <View style={styles.tokenIcon}>
                <Ionicons name="diamond" size={22} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.tokenName}>ZNT Token</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.priceValue}>${ZNT_PRICE_USD.toFixed(4)}</Text>
                  <View style={[styles.changeBadge, { backgroundColor: ZNT_PRICE_CHANGE > 0 ? Theme.colors.success + '20' : Theme.colors.error + '20' }]}>
                    <Ionicons name={ZNT_PRICE_CHANGE > 0 ? 'trending-up' : 'trending-down'} size={12} color={ZNT_PRICE_CHANGE > 0 ? Theme.colors.success : Theme.colors.error} />
                    <Text style={[styles.changeText, { color: ZNT_PRICE_CHANGE > 0 ? Theme.colors.success : Theme.colors.error }]}>
                      {ZNT_PRICE_CHANGE > 0 ? '+' : ''}{ZNT_PRICE_CHANGE}%
                    </Text>
                  </View>
                </View>
                <Text style={styles.priceSub}>24h change</Text>
              </View>
            </View>

            {/* Sparkline */}
            <View style={styles.sparkline}>
              {CHART_BARS.map((h, i) => (
                <View
                  key={i}
                  style={[
                    styles.sparkBar,
                    {
                      height: h * 36,
                      backgroundColor: i === CHART_BARS.length - 1
                        ? Theme.colors.success
                        : Theme.colors.primary + (Math.round(40 + h * 120)).toString(16).padStart(2, '0'),
                    },
                  ]}
                />
              ))}
            </View>
          </Animated.View>

          {/* Tabs */}
          <Animated.View style={[styles.tabBar, { opacity: contentAnim }]}>
            <View style={styles.tabTrack}>
              <Animated.View style={[styles.tabIndicator, { transform: [{ translateX: tabIndicatorX }], width: TAB_WIDTH }]} />
              {(['swap', 'market', 'history'] as ActiveTab[]).map(tab => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tabBtn, { width: TAB_WIDTH }]}
                  onPress={() => switchTab(tab)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={tab === 'swap' ? 'swap-horizontal' : tab === 'market' ? 'bar-chart' : 'time'}
                    size={16}
                    color={activeTab === tab ? Theme.colors.primary : Theme.colors.textMuted}
                  />
                  <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          {/* SWAP TAB */}
          {activeTab === 'swap' && (
            <Animated.View style={{ opacity: contentAnim }}>
              {/* Pair selector */}
              <View style={styles.pairRow}>
                {PAIRS.map((p, i) => (
                  <TouchableOpacity
                    key={p.to}
                    style={[styles.pairChip, selectedPair === i && styles.pairChipActive]}
                    onPress={() => setSelectedPair(i)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.pairChipText, selectedPair === i && styles.pairChipTextActive]}>
                      ZNT/{p.to}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Swap card */}
              <View style={styles.swapCard}>
                {/* From */}
                <View style={styles.swapField}>
                  <View style={styles.swapFieldHeader}>
                    <Text style={styles.swapFieldLabel}>You Send</Text>
                    <TouchableOpacity onPress={setMax} activeOpacity={0.7}>
                      <Text style={styles.maxBtn}>MAX {balance.toFixed(0)} ZNT</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.swapInputRow}>
                    <View style={styles.tokenChip}>
                      <Ionicons name="diamond" size={16} color={Theme.colors.primary} />
                      <Text style={styles.tokenChipText}>ZNT</Text>
                    </View>
                    <TextInput
                      style={[styles.swapInput, insufficient && styles.swapInputError]}
                      value={fromAmount}
                      onChangeText={setFromAmount}
                      placeholder="0.00"
                      placeholderTextColor={Theme.colors.textMuted}
                      keyboardType="decimal-pad"
                    />
                  </View>
                  {insufficient && (
                    <Text style={styles.errorText}>Insufficient balance</Text>
                  )}
                </View>

                {/* Arrow */}
                <View style={styles.swapArrowWrap}>
                  <Animated.View style={{ transform: [{ rotate: arrowSpin }] }}>
                    <View style={styles.swapArrow}>
                      <Ionicons name="swap-vertical" size={20} color={Theme.colors.primary} />
                    </View>
                  </Animated.View>
                </View>

                {/* To */}
                <View style={styles.swapField}>
                  <View style={styles.swapFieldHeader}>
                    <Text style={styles.swapFieldLabel}>You Receive</Text>
                    <Text style={styles.rateHint}>
                      1 ZNT = {pair.rate < 0.001 ? pair.rate.toFixed(8) : pair.rate.toFixed(4)} {pair.to}
                    </Text>
                  </View>
                  <View style={styles.swapInputRow}>
                    <View style={[styles.tokenChip, { backgroundColor: pair.toColor + '20', borderColor: pair.toColor + '40' }]}>
                      <Text style={[styles.tokenChipText, { color: pair.toColor }]}>{pair.to}</Text>
                    </View>
                    <Text style={[styles.swapOutput, !toAmount && { color: Theme.colors.textMuted }]}>
                      {toAmount || '0.00'}
                    </Text>
                  </View>
                </View>

                {/* Fee row */}
                <View style={styles.feeRow}>
                  <Text style={styles.feeLabel}>Network Fee</Text>
                  <Text style={styles.feeValue}>~0.5 ZNT</Text>
                </View>
                <View style={styles.feeRow}>
                  <Text style={styles.feeLabel}>Exchange Rate</Text>
                  <Text style={styles.feeValue}>1 ZNT = ${ZNT_PRICE_USD.toFixed(4)}</Text>
                </View>

                {/* Swap button */}
                <Animated.View style={{ transform: [{ scale: swapBtnScale }] }}>
                  <TouchableOpacity
                    style={[
                      styles.swapBtn,
                      (!fromAmount || Number(fromAmount) <= 0 || !!insufficient) && styles.swapBtnDisabled,
                    ]}
                    onPress={handleSwap}
                    activeOpacity={0.85}
                    disabled={!fromAmount || Number(fromAmount) <= 0 || !!insufficient || swapping}
                  >
                    {swapping ? (
                      <Text style={styles.swapBtnText}>Processing...</Text>
                    ) : (
                      <>
                        <Ionicons name="swap-horizontal" size={18} color="#FFFFFF" />
                        <Text style={styles.swapBtnText}>Swap ZNT → {pair.to}</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              </View>

              {/* Success message */}
              {swapSuccess && (
                <Animated.View style={[styles.successBanner, { transform: [{ scale: successAnim }], opacity: successAnim }]}>
                  <Ionicons name="checkmark-circle" size={20} color={Theme.colors.success} />
                  <Text style={styles.successText}>Swap completed! Tokens received.</Text>
                </Animated.View>
              )}
            </Animated.View>
          )}

          {/* MARKET TAB */}
          {activeTab === 'market' && (
            <Animated.View style={{ opacity: contentAnim }}>
              {/* Stats grid */}
              <View style={styles.statsGrid}>
                {MARKET_DATA.map(stat => (
                  <View key={stat.label} style={styles.statBox}>
                    <Text style={styles.statBoxLabel}>{stat.label}</Text>
                    <Text style={styles.statBoxValue}>{stat.value}</Text>
                    {stat.change && (
                      <Text style={[styles.statBoxChange, { color: stat.up ? Theme.colors.success : Theme.colors.error }]}>
                        {stat.change}
                      </Text>
                    )}
                  </View>
                ))}
              </View>

              {/* Rate cards */}
              <Text style={styles.sectionTitle}>Exchange Rates</Text>
              {PAIRS.map((p, i) => (
                <TouchableOpacity
                  key={p.to}
                  style={styles.rateCard}
                  onPress={() => { setSelectedPair(i); switchTab('swap'); }}
                  activeOpacity={0.7}
                >
                  <View style={[styles.rateIcon, { backgroundColor: p.toColor + '20' }]}>
                    <Text style={[styles.rateIconText, { color: p.toColor }]}>{p.to}</Text>
                  </View>
                  <View style={styles.rateInfo}>
                    <Text style={styles.ratePairText}>ZNT / {p.to}</Text>
                    <Text style={styles.rateSubText}>Zenith Token</Text>
                  </View>
                  <View style={styles.rateRight}>
                    <Text style={styles.rateValue}>
                      {p.rate < 0.001 ? p.rate.toFixed(8) : p.rate.toFixed(4)} {p.to}
                    </Text>
                    <View style={styles.tradeBtn}>
                      <Text style={styles.tradeBtnText}>Trade</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}

              {/* Info banner */}
              <View style={styles.infoBanner}>
                <Ionicons name="information-circle-outline" size={18} color={Theme.colors.primary} />
                <Text style={styles.infoText}>
                  Prices update in real-time. Exchange rates include a 0.5% network fee.
                </Text>
              </View>
            </Animated.View>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (
            <Animated.View style={{ opacity: contentAnim }}>
              {/* Summary */}
              <View style={styles.historySummary}>
                <View style={styles.historySummaryItem}>
                  <Text style={styles.historySummaryLabel}>Total Swapped</Text>
                  <Text style={styles.historySummaryValue}>4,500 ZNT</Text>
                </View>
                <View style={styles.historySumDivider} />
                <View style={styles.historySummaryItem}>
                  <Text style={styles.historySummaryLabel}>Total Received</Text>
                  <Text style={[styles.historySummaryValue, { color: Theme.colors.success }]}>$189.40</Text>
                </View>
                <View style={styles.historySumDivider} />
                <View style={styles.historySummaryItem}>
                  <Text style={styles.historySummaryLabel}>Transactions</Text>
                  <Text style={styles.historySummaryValue}>{MOCK_HISTORY.length}</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Recent Transactions</Text>
              {MOCK_HISTORY.map(tx => (
                <TxRow key={tx.id} tx={tx} anim={contentAnim} />
              ))}

              <View style={styles.historyFooter}>
                <Ionicons name="time-outline" size={14} color={Theme.colors.textMuted} />
                <Text style={styles.historyFooterText}>Showing last 30 days</Text>
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLabel: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.secondary,
    letterSpacing: 2,
    marginBottom: 2,
  },
  headerSub: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Theme.colors.success + '20',
    borderRadius: Theme.borderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Theme.colors.success + '40',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Theme.colors.success,
  },
  liveText: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.success,
  },
  priceCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.md,
  },
  priceCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  tokenIcon: {
    width: 48,
    height: 48,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.elevation.sm,
  },
  tokenName: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textMuted,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  priceValue: {
    fontSize: Theme.typography.fontSize.xxl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: Theme.borderRadius.sm,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  changeText: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.bold,
  },
  priceSub: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  sparkline: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 40,
  },
  sparkBar: {
    width: 5,
    borderRadius: 2,
    minHeight: 4,
  },
  tabBar: {
    marginBottom: 20,
  },
  tabTrack: {
    flexDirection: 'row',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: Theme.colors.primary + '18',
    borderRadius: Theme.borderRadius.lg,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    zIndex: 1,
  },
  tabLabel: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.textMuted,
  },
  tabLabelActive: {
    color: Theme.colors.primary,
    fontWeight: Theme.typography.fontWeight.semibold,
  },
  // Swap tab
  pairRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  pairChip: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    backgroundColor: Theme.colors.surface,
  },
  pairChipActive: {
    borderColor: Theme.colors.primary,
    backgroundColor: Theme.colors.primary + '18',
  },
  pairChipText: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textMuted,
  },
  pairChipTextActive: {
    color: Theme.colors.primary,
  },
  swapCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.md,
    marginBottom: 12,
  },
  swapField: {
    backgroundColor: Theme.colors.backgroundSecondary,
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    marginBottom: 4,
  },
  swapFieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  swapFieldLabel: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.textMuted,
  },
  maxBtn: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.primary,
    letterSpacing: 0.5,
  },
  swapInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tokenChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Theme.colors.primary + '20',
    borderRadius: Theme.borderRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Theme.colors.primary + '40',
  },
  tokenChipText: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.primary,
  },
  swapInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
    padding: 0,
  },
  swapInputError: {
    color: Theme.colors.error,
  },
  swapOutput: {
    flex: 1,
    fontSize: 24,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
  },
  errorText: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.error,
    marginTop: 4,
    marginLeft: 2,
  },
  swapArrowWrap: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  swapArrow: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.primary + '40',
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.elevation.sm,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.divider,
    marginTop: 4,
  },
  feeLabel: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textMuted,
  },
  feeValue: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.text,
  },
  rateHint: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.borderRadius.lg,
    paddingVertical: 16,
    marginTop: 16,
    ...Theme.elevation.md,
  },
  swapBtnDisabled: {
    backgroundColor: Theme.colors.disabled,
    ...Theme.elevation.none,
  },
  swapBtnText: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Theme.colors.success + '18',
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: Theme.colors.success + '40',
    marginTop: 4,
  },
  successText: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.success,
  },
  // Market tab
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  statBox: {
    width: (SCREEN_WIDTH - 48 - 10) / 2,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.xs,
  },
  statBoxLabel: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  statBoxValue: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  statBoxChange: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
  },
  sectionTitle: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
    marginBottom: 12,
  },
  rateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.xs,
  },
  rateIcon: {
    width: 44,
    height: 44,
    borderRadius: Theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rateIconText: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.bold,
  },
  rateInfo: {
    flex: 1,
  },
  ratePairText: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  rateSubText: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  rateRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  rateValue: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
  },
  tradeBtn: {
    backgroundColor: Theme.colors.primary + '20',
    borderRadius: Theme.borderRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Theme.colors.primary + '40',
  },
  tradeBtnText: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.primary,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Theme.colors.primary + '10',
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: Theme.colors.primary + '25',
    marginTop: 8,
  },
  infoText: {
    flex: 1,
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },
  // History tab
  historySummary: {
    flexDirection: 'row',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.sm,
  },
  historySummaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  historySumDivider: {
    width: 1,
    backgroundColor: Theme.colors.divider,
  },
  historySummaryLabel: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
    textAlign: 'center',
  },
  historySummaryValue: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
    textAlign: 'center',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.xs,
  },
  txIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.primary + '20',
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
  txTime: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 5,
  },
  txAmount: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.success,
  },
  txBadge: {
    backgroundColor: Theme.colors.success + '20',
    borderRadius: Theme.borderRadius.xs,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  txBadgeText: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.success,
  },
  historyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  historyFooterText: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
});
