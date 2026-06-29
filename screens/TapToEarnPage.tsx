import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  Dimensions,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { Theme } from '../theme/AppTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const INITIAL_BALANCE = 1240.5;
const EARN_PER_TAP = 0.25;
const MAX_ENERGY = 100;
const ENERGY_PER_TAP = 2;
const ENERGY_REGEN_RATE = 1;

interface FloatParticle {
  id: number;
  anim: Animated.Value;
  translateX: Animated.Value;
  value: string;
  x: number;
}

// Session history item component
const SessionItem = ({ session, anim }: {
  session: { time: string; earned: number; taps: number };
  anim: Animated.Value;
}) => {
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });

  return (
    <Animated.View style={[styles.sessionItem, { opacity, transform: [{ translateX }] }]}>
      <View style={styles.sessionIconWrap}>
        <Ionicons name="flash" size={18} color={Theme.colors.secondary} />
      </View>
      <View style={styles.sessionInfo}>
        <Text style={styles.sessionTime}>{session.time}</Text>
        <Text style={styles.sessionTaps}>{session.taps} taps</Text>
      </View>
      <View style={styles.sessionEarned}>
        <Text style={styles.sessionEarnedAmt}>+{session.earned.toFixed(2)}</Text>
        <Text style={styles.sessionToken}>ZNT</Text>
      </View>
    </Animated.View>
  );
};

// Energy bar component
const EnergyBar = ({ energy, maxEnergy }: { energy: number; maxEnergy: number }) => {
  const width = useRef(new Animated.Value(energy / maxEnergy)).current;

  useEffect(() => {
    Animated.timing(width, { toValue: energy / maxEnergy, duration: 200, useNativeDriver: false }).start();
  }, [energy]);

  const barWidth = width.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const barColor = energy > 60 ? '#10B981' : energy > 30 ? '#F59E0B' : '#EF4444';

  return (
    <View style={styles.energyBarContainer}>
      <View style={styles.energyBarTrack}>
        <Animated.View style={[styles.energyBarFill, { width: barWidth, backgroundColor: barColor }]} />
      </View>
    </View>
  );
};

export default function TapToEarnPage() {
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [sessionEarned, setSessionEarned] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [energy, setEnergy] = useState(MAX_ENERGY);
  const [particles, setParticles] = useState<FloatParticle[]>([]);
  const [sessions] = useState([
    { time: '2h ago', earned: 12.50, taps: 50 },
    { time: '5h ago', earned: 8.75, taps: 35 },
    { time: 'Yesterday', earned: 22.00, taps: 88 },
    { time: '2 days ago', earned: 15.25, taps: 61 },
  ]);

  const particleIdRef = useRef(0);
  const headerAnim = useRef(new Animated.Value(0)).current;
  const orbScale = useRef(new Animated.Value(1)).current;
  const orbGlow = useRef(new Animated.Value(0)).current;
  const orbPulse = useRef(new Animated.Value(1)).current;
  const balanceAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;
  const tapScaleAnim = useRef(new Animated.Value(1)).current;
  const energyRef = useRef(MAX_ENERGY);

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(balanceAnim, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(orbPulse, { toValue: 1.06, duration: 1800, useNativeDriver: true }),
        Animated.timing(orbPulse, { toValue: 1, duration: 1800, useNativeDriver: true }),
      ])
    );
    pulse.start();

    // Energy regeneration
    const regenInterval = setInterval(() => {
      setEnergy(prev => {
        const newEnergy = Math.min(MAX_ENERGY, prev + ENERGY_REGEN_RATE);
        energyRef.current = newEnergy;
        return newEnergy;
      });
    }, 2000);

    return () => {
      pulse.stop();
      clearInterval(regenInterval);
    };
  }, []);

  const spawnParticle = useCallback((x: number) => {
    const id = particleIdRef.current++;
    const anim = new Animated.Value(0);
    const translateX = new Animated.Value(0);
    const randomX = (Math.random() - 0.5) * 80;

    setParticles(prev => [...prev, {
      id,
      anim,
      translateX,
      value: `+${EARN_PER_TAP.toFixed(2)}`,
      x: randomX,
    }]);

    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(translateX, { toValue: randomX * 0.3, tension: 40, friction: 6, useNativeDriver: true }),
    ]).start(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    });
  }, []);

  const handleTap = useCallback(() => {
    if (energyRef.current < ENERGY_PER_TAP) return;

    // Update energy
    setEnergy(prev => {
      const newEnergy = Math.max(0, prev - ENERGY_PER_TAP);
      energyRef.current = newEnergy;
      return newEnergy;
    });

    setBalance(prev => prev + EARN_PER_TAP);
    setSessionEarned(prev => prev + EARN_PER_TAP);
    setTapCount(prev => prev + 1);

    // Spawn particle
    spawnParticle(0);

    // Tap animation
    Animated.sequence([
      Animated.spring(tapScaleAnim, { toValue: 0.92, tension: 200, friction: 8, useNativeDriver: true }),
      Animated.spring(tapScaleAnim, { toValue: 1, tension: 120, friction: 6, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.timing(orbGlow, { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(orbGlow, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [spawnParticle]);

  const headerTranslate = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] });
  const balanceScale = balanceAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  const contentOpacity = contentAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const glowOpacity = orbGlow.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.9] });

  const isOutOfEnergy = energy < ENERGY_PER_TAP;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { transform: [{ translateY: headerTranslate }], opacity: headerAnim }]}>
          <View>
            <Text style={styles.headerLabel}>TAP TO EARN</Text>
            <Text style={styles.headerSub}>ZNT Token Mining</Text>
          </View>
          <TouchableOpacity style={styles.boostBtn} activeOpacity={0.8}>
            <Ionicons name="rocket" size={16} color={Theme.colors.primary} />
            <Text style={styles.boostText}>Boost</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Balance */}
        <Animated.View style={[styles.balanceSection, { transform: [{ scale: balanceScale }], opacity: balanceAnim }]}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balanceNumber}>{balance.toFixed(2)}</Text>
            <View style={styles.tokenBadge}>
              <Text style={styles.tokenText}>ZNT</Text>
            </View>
          </View>
          {sessionEarned > 0 && (
            <Text style={styles.sessionEarnedLabel}>
              +{sessionEarned.toFixed(2)} ZNT this session
            </Text>
          )}
        </Animated.View>

        {/* Tap orb area */}
        <View style={styles.orbSection}>
          {/* Glow ring */}
          <Animated.View style={[styles.glowRing, { opacity: glowOpacity }]} />
          <Animated.View style={[styles.orbRing2]} />

          {/* Tap button */}
          <Animated.View style={{ transform: [{ scale: Animated.multiply(orbPulse, tapScaleAnim) }] }}>
            <Pressable
              onPress={handleTap}
              style={[styles.tapOrb, isOutOfEnergy && styles.tapOrbDepleted]}
            >
              <View style={styles.tapOrbInner}>
                <Svg width={80} height={80} style={StyleSheet.absoluteFill}>
                  <Defs>
                    <SvgLinearGradient id="orbGrad" x1="0" y1="0" x2="1" y2="1">
                      <Stop offset="0" stopColor={isOutOfEnergy ? '#3A3A5A' : '#6366F1'} stopOpacity="1" />
                      <Stop offset="1" stopColor={isOutOfEnergy ? '#2A2A40' : '#8B5CF6'} stopOpacity="1" />
                    </SvgLinearGradient>
                    <SvgLinearGradient id="shimmer" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.2" />
                      <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                    </SvgLinearGradient>
                  </Defs>
                  <Circle cx={40} cy={40} r={40} fill="url(#orbGrad)" />
                  <Circle cx={40} cy={25} r={20} fill="url(#shimmer)" />
                </Svg>
                <Ionicons
                  name={isOutOfEnergy ? 'battery-dead-outline' : 'flash'}
                  size={48}
                  color={isOutOfEnergy ? Theme.colors.textMuted : '#FFFFFF'}
                />
                <Text style={[styles.tapLabel, isOutOfEnergy && { color: Theme.colors.textMuted }]}>
                  {isOutOfEnergy ? 'Recharging' : 'TAP'}
                </Text>
              </View>
            </Pressable>
          </Animated.View>

          {/* Float particles */}
          {particles.map(p => {
            const translateY = p.anim.interpolate({ inputRange: [0, 1], outputRange: [0, -120] });
            const opacity = p.anim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0.8, 0] });
            return (
              <Animated.View
                key={p.id}
                style={[styles.particle, { transform: [{ translateY }, { translateX: p.translateX }], opacity }]}
                pointerEvents="none"
              >
                <Text style={styles.particleText}>{p.value}</Text>
              </Animated.View>
            );
          })}
        </View>

        {/* Stats row */}
        <Animated.View style={[styles.statsRow, { opacity: contentOpacity }]}>
          <View style={styles.statCard}>
            <Ionicons name="hand-left" size={18} color={Theme.colors.primary} />
            <Text style={styles.statNumber}>{tapCount.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Taps Today</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMid]}>
            <Ionicons name="trending-up" size={18} color={Theme.colors.success} />
            <Text style={styles.statNumber}>{(EARN_PER_TAP * 3600).toFixed(0)}</Text>
            <Text style={styles.statLabel}>ZNT/Hour</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="people" size={18} color={Theme.colors.secondary} />
            <Text style={styles.statNumber}>12,847</Text>
            <Text style={styles.statLabel}>Miners Online</Text>
          </View>
        </Animated.View>

        {/* Energy */}
        <Animated.View style={[styles.energyCard, { opacity: contentOpacity }]}>
          <View style={styles.energyHeader}>
            <View style={styles.energyLabelRow}>
              <Ionicons name="battery-charging" size={18} color={energy > 30 ? Theme.colors.success : Theme.colors.error} />
              <Text style={styles.energyTitle}>Energy</Text>
            </View>
            <Text style={[styles.energyValue, { color: energy > 30 ? Theme.colors.success : Theme.colors.error }]}>
              {Math.round(energy)}/{MAX_ENERGY}
            </Text>
          </View>
          <EnergyBar energy={energy} maxEnergy={MAX_ENERGY} />
          <Text style={styles.energyHint}>Regenerates 1 point every 2 seconds</Text>
        </Animated.View>

        {/* Session History */}
        <Animated.View style={[styles.historySection, { opacity: contentOpacity }]}>
          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Session History</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          {sessions.map((session, i) => (
            <SessionItem key={i} session={session} anim={contentAnim} />
          ))}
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
    paddingBottom: 8,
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
  boostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Theme.colors.primary + '40',
    ...Theme.elevation.sm,
  },
  boostText: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.primary,
  },
  balanceSection: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  balanceLabel: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.textMuted,
    letterSpacing: 1,
    marginBottom: 8,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  balanceNumber: {
    fontSize: 44,
    fontWeight: Theme.typography.fontWeight.extrabold,
    color: Theme.colors.text,
  },
  tokenBadge: {
    backgroundColor: Theme.colors.secondary + '30',
    borderRadius: Theme.borderRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Theme.colors.secondary + '60',
  },
  tokenText: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.secondary,
  },
  sessionEarnedLabel: {
    marginTop: 8,
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.success,
    fontWeight: Theme.typography.fontWeight.medium,
  },
  orbSection: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
    marginVertical: 8,
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Theme.colors.primary + '15',
  },
  orbRing2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: Theme.colors.primary + '25',
  },
  tapOrb: {
    width: 130,
    height: 130,
    borderRadius: 65,
    overflow: 'hidden',
    ...Theme.elevation.xl,
  },
  tapOrbDepleted: {
    opacity: 0.6,
  },
  tapOrbInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  tapLabel: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.bold,
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  particle: {
    position: 'absolute',
    top: 80,
  },
  particleText: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.success,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.sm,
  },
  statCardMid: {
    borderColor: Theme.colors.success + '30',
    backgroundColor: Theme.colors.success + '08',
  },
  statNumber: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
  },
  statLabel: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
    textAlign: 'center',
  },
  energyCard: {
    marginHorizontal: 24,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.sm,
  },
  energyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  energyLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  energyTitle: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
  },
  energyValue: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.bold,
  },
  energyBarContainer: {
    marginBottom: 8,
  },
  energyBarTrack: {
    height: 8,
    backgroundColor: Theme.colors.backgroundSecondary,
    borderRadius: Theme.borderRadius.full,
    overflow: 'hidden',
  },
  energyBarFill: {
    height: 8,
    borderRadius: Theme.borderRadius.full,
  },
  energyHint: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  historySection: {
    paddingHorizontal: 24,
  },
  historyHeader: {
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
  seeAllText: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.typography.fontWeight.medium,
  },
  sessionItem: {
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
  sessionIconWrap: {
    width: 38,
    height: 38,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.secondary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionTime: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  sessionTaps: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textMuted,
  },
  sessionEarned: {
    alignItems: 'flex-end',
  },
  sessionEarnedAmt: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.success,
  },
  sessionToken: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
    fontWeight: Theme.typography.fontWeight.medium,
  },
});
