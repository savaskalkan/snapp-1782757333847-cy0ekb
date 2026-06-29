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
import Svg, { Path, Circle, Line, Defs, LinearGradient as SvgLinearGradient, Stop, G } from 'react-native-svg';
import { Theme } from '../theme/AppTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRAPH_WIDTH = SCREEN_WIDTH - 48;
const GRAPH_HEIGHT = 120;

// Biorhythm calculations
const CYCLES = {
  physical: { days: 23, color: '#EF4444', label: 'Physical', icon: 'fitness-outline' as const },
  emotional: { days: 28, color: '#F59E0B', label: 'Emotional', icon: 'heart-outline' as const },
  intellectual: { days: 33, color: '#6366F1', label: 'Intellectual', icon: 'brain-outline' as const },
};

const BIRTH_DATE = new Date('1990-05-15');

function getBiorhythmValue(birthDate: Date, targetDate: Date, cycleDays: number): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysSinceBirth = Math.floor((targetDate.getTime() - birthDate.getTime()) / msPerDay);
  return Math.sin((2 * Math.PI * daysSinceBirth) / cycleDays);
}

function getScorePercent(value: number): number {
  return Math.round((value + 1) * 50);
}

function getPhaseLabel(value: number): string {
  if (value > 0.5) return 'Peak';
  if (value > 0) return 'Rising';
  if (value > -0.5) return 'Declining';
  return 'Rest';
}

function getInsight(physical: number, emotional: number, intellectual: number): string {
  const avg = (physical + emotional + intellectual) / 3;
  if (avg > 0.5) return 'Your energy is at its zenith! Perfect time for challenging tasks and social interactions.';
  if (avg > 0) return 'You\'re in a positive phase. Focus on steady progress and maintain your momentum.';
  if (avg > -0.5) return 'Energy is declining. Prioritize rest, recovery, and lighter tasks today.';
  return 'Rest cycle active. This is ideal for reflection, planning, and recharging your energy.';
}

// Generate SVG path for biorhythm curve over 14 days
function generatePath(birthDate: Date, cycleDays: number, daysBack: number = 7, daysForward: number = 7): string {
  const today = new Date();
  const totalDays = daysBack + daysForward;
  const points: { x: number; y: number }[] = [];

  for (let i = 0; i <= totalDays; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - daysBack + i);
    const value = getBiorhythmValue(birthDate, date, cycleDays);
    const x = (i / totalDays) * GRAPH_WIDTH;
    const y = GRAPH_HEIGHT / 2 - (value * GRAPH_HEIGHT * 0.42);
    points.push({ x, y });
  }

  return points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
}

// Circular progress component
const CycleCircle = ({ value, color, label, icon, animValue }: {
  value: number;
  color: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  animValue: Animated.Value;
}) => {
  const percent = getScorePercent(value);
  const phase = getPhaseLabel(value);
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (percent / 100) * circumference;

  const scale = animValue.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  const opacity = animValue.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <Animated.View style={[styles.cycleCard, { transform: [{ scale }], opacity }]}>
      <View style={styles.cycleCircleContainer}>
        <Svg width={80} height={80}>
          <Defs>
            <SvgLinearGradient id={`grad-${label}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity="1" />
              <Stop offset="1" stopColor={color + '80'} stopOpacity="0.8" />
            </SvgLinearGradient>
          </Defs>
          <Circle cx={40} cy={40} r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth={6} fill="none" />
          <Circle
            cx={40}
            cy={40}
            r={radius}
            stroke={color}
            strokeWidth={6}
            fill="none"
            strokeDasharray={`${strokeDash} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(-90 40 40)"
          />
        </Svg>
        <View style={styles.cycleOverlay}>
          <Text style={[styles.cyclePercent, { color }]}>{percent}</Text>
        </View>
      </View>
      <Ionicons name={icon} size={16} color={color} style={{ marginBottom: 4 }} />
      <Text style={styles.cycleLabel}>{label}</Text>
      <View style={[styles.phaseBadge, { backgroundColor: color + '20' }]}>
        <Text style={[styles.phaseText, { color }]}>{phase}</Text>
      </View>
    </Animated.View>
  );
};

// Insight card component
const InsightCard = ({ anim }: { anim: Animated.Value }) => {
  const today = new Date();
  const physVal = getBiorhythmValue(BIRTH_DATE, today, CYCLES.physical.days);
  const emoVal = getBiorhythmValue(BIRTH_DATE, today, CYCLES.emotional.days);
  const intVal = getBiorhythmValue(BIRTH_DATE, today, CYCLES.intellectual.days);
  const insight = getInsight(physVal, emoVal, intVal);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <Animated.View style={[styles.insightCard, { transform: [{ translateY }], opacity }]}>
      <View style={styles.insightHeader}>
        <Ionicons name="bulb" size={20} color="#F59E0B" />
        <Text style={styles.insightTitle}>Daily Zenith Insight</Text>
      </View>
      <Text style={styles.insightText}>{insight}</Text>
    </Animated.View>
  );
};

// Biorhythm wave graph
const BiorhythmGraph = ({ anim }: { anim: Animated.Value }) => {
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const today = new Date();
  const centerX = GRAPH_WIDTH / 2;

  return (
    <Animated.View style={[styles.graphCard, { opacity }]}>
      <View style={styles.graphHeader}>
        <Text style={styles.graphTitle}>14-Day Cycle View</Text>
        <View style={styles.graphLegend}>
          {Object.entries(CYCLES).map(([key, cycle]) => (
            <View key={key} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: cycle.color }]} />
              <Text style={styles.legendText}>{cycle.label}</Text>
            </View>
          ))}
        </View>
      </View>
      <Svg width={GRAPH_WIDTH} height={GRAPH_HEIGHT + 20} style={{ marginTop: 8 }}>
        {/* Center line */}
        <Line
          x1={0}
          y1={GRAPH_HEIGHT / 2 + 10}
          x2={GRAPH_WIDTH}
          y2={GRAPH_HEIGHT / 2 + 10}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
        {/* Today marker */}
        <Line
          x1={centerX}
          y1={0}
          x2={centerX}
          y2={GRAPH_HEIGHT + 20}
          stroke="rgba(255,255,255,0.3)"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Circle cx={centerX} cy={GRAPH_HEIGHT + 14} r={3} fill="rgba(255,255,255,0.5)" />
        {/* Biorhythm curves */}
        {Object.entries(CYCLES).map(([key, cycle]) => (
          <G key={key}>
            <Path
              d={generatePath(BIRTH_DATE, cycle.days)}
              stroke={cycle.color}
              strokeWidth={2}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              y={10}
            />
          </G>
        ))}
      </Svg>
      <View style={styles.graphDates}>
        <Text style={styles.graphDateText}>-7 days</Text>
        <Text style={[styles.graphDateText, { color: Theme.colors.text }]}>Today</Text>
        <Text style={styles.graphDateText}>+7 days</Text>
      </View>
    </Animated.View>
  );
};

// Recommendation item
const RecommendationItem = ({ icon, title, desc, color, anim, index }: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
  color: string;
  anim: Animated.Value;
  index: number;
}) => {
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] });
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <Animated.View style={[styles.recItem, { transform: [{ translateX }], opacity }]}>
      <View style={[styles.recIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={styles.recContent}>
        <Text style={styles.recTitle}>{title}</Text>
        <Text style={styles.recDesc}>{desc}</Text>
      </View>
    </Animated.View>
  );
};

export default function BiorhythmPage() {
  const today = new Date();
  const physVal = getBiorhythmValue(BIRTH_DATE, today, CYCLES.physical.days);
  const emoVal = getBiorhythmValue(BIRTH_DATE, today, CYCLES.emotional.days);
  const intVal = getBiorhythmValue(BIRTH_DATE, today, CYCLES.intellectual.days);
  const overallScore = Math.round(((physVal + emoVal + intVal) / 3 + 1) * 50);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const physAnim = useRef(new Animated.Value(0)).current;
  const emoAnim = useRef(new Animated.Value(0)).current;
  const intAnim = useRef(new Animated.Value(0)).current;
  const graphAnim = useRef(new Animated.Value(0)).current;
  const insightAnim = useRef(new Animated.Value(0)).current;
  const recAnim = useRef(new Animated.Value(0)).current;

  const [dateOffset, setDateOffset] = useState(0);

  const scoreScale = useRef(new Animated.Value(0)).current;
  const scorePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(physAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(emoAnim, { toValue: 1, duration: 350, delay: 80, useNativeDriver: true }),
        Animated.timing(intAnim, { toValue: 1, duration: 350, delay: 160, useNativeDriver: true }),
      ]),
      Animated.timing(graphAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(insightAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(recAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();

    Animated.spring(scoreScale, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(scorePulse, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(scorePulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, []);

  const headerTranslateY = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
  const headerOpacity = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const recommendations = [
    {
      icon: 'barbell-outline' as const,
      title: 'Physical Activity',
      desc: physVal > 0 ? 'Great day for intense workouts and physical challenges' : 'Light stretching and recovery exercises recommended',
      color: CYCLES.physical.color,
    },
    {
      icon: 'people-outline' as const,
      title: 'Social Interactions',
      desc: emoVal > 0 ? 'High emotional energy — ideal for important conversations' : 'Keep interactions light; avoid emotional confrontations',
      color: CYCLES.emotional.color,
    },
    {
      icon: 'book-outline' as const,
      title: 'Mental Tasks',
      desc: intVal > 0 ? 'Peak cognitive function — tackle complex problems now' : 'Creative and routine tasks are better suited for today',
      color: CYCLES.intellectual.color,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { transform: [{ translateY: headerTranslateY }], opacity: headerOpacity }]}>
          <View>
            <Text style={styles.headerLabel}>BIORHYTHM</Text>
            <Text style={styles.headerDate}>{dateStr}</Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
            <Ionicons name="settings-outline" size={22} color={Theme.colors.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Zenith Score */}
        <Animated.View style={[styles.scoreContainer, { transform: [{ scale: scoreScale }] }]}>
          <Animated.View style={[styles.scoreOrb, { transform: [{ scale: scorePulse }] }]}>
            <View style={styles.scoreOrbInner}>
              <Text style={styles.scoreNumber}>{overallScore}</Text>
              <Text style={styles.scoreLabel}>Zenith Score</Text>
            </View>
          </Animated.View>
          <Text style={styles.scoreSubtext}>
            {overallScore >= 70 ? 'Exceptional Day' : overallScore >= 50 ? 'Balanced State' : 'Recovery Phase'}
          </Text>
        </Animated.View>

        {/* Cycle Cards */}
        <View style={styles.cyclesRow}>
          <CycleCircle value={physVal} color={CYCLES.physical.color} label="Physical" icon={CYCLES.physical.icon} animValue={physAnim} />
          <CycleCircle value={emoVal} color={CYCLES.emotional.color} label="Emotional" icon={CYCLES.emotional.icon} animValue={emoAnim} />
          <CycleCircle value={intVal} color={CYCLES.intellectual.color} label="Intellectual" icon={CYCLES.intellectual.icon} animValue={intAnim} />
        </View>

        {/* Graph */}
        <BiorhythmGraph anim={graphAnim} />

        {/* Insight */}
        <InsightCard anim={insightAnim} />

        {/* Recommendations */}
        <Animated.View style={[styles.recSection, { opacity: recAnim }]}>
          <Text style={styles.sectionTitle}>Today's Recommendations</Text>
          {recommendations.map((rec, i) => (
            <RecommendationItem
              key={rec.title}
              icon={rec.icon}
              title={rec.title}
              desc={rec.desc}
              color={rec.color}
              anim={recAnim}
              index={i}
            />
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
    color: Theme.colors.primary,
    letterSpacing: 2,
    marginBottom: 2,
  },
  headerDate: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.elevation.sm,
  },
  scoreContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  scoreOrb: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Theme.colors.surface,
    borderWidth: 2,
    borderColor: Theme.colors.primary + '50',
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.elevation.xl,
  },
  scoreOrbInner: {
    alignItems: 'center',
  },
  scoreNumber: {
    fontSize: 52,
    fontWeight: Theme.typography.fontWeight.extrabold,
    color: Theme.colors.primary,
    lineHeight: 58,
  },
  scoreLabel: {
    fontSize: Theme.typography.fontSize.sm,
    fontWeight: Theme.typography.fontWeight.medium,
    color: Theme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  scoreSubtext: {
    marginTop: 12,
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.accent,
  },
  cyclesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  cycleCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.sm,
  },
  cycleCircleContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  cycleOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cyclePercent: {
    fontSize: Theme.typography.fontSize.xl,
    fontWeight: Theme.typography.fontWeight.bold,
  },
  cycleLabel: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.textSecondary,
    marginBottom: 6,
  },
  phaseBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Theme.borderRadius.full,
  },
  phaseText: {
    fontSize: Theme.typography.fontSize.xs,
    fontWeight: Theme.typography.fontWeight.semibold,
  },
  graphCard: {
    marginHorizontal: 24,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.xl,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.md,
  },
  graphHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  graphTitle: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
  },
  graphLegend: {
    flexDirection: 'row',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  graphDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  graphDateText: {
    fontSize: Theme.typography.fontSize.xs,
    color: Theme.colors.textMuted,
  },
  insightCard: {
    marginHorizontal: 24,
    backgroundColor: '#1A1A10',
    borderRadius: Theme.borderRadius.xl,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F59E0B30',
    ...Theme.elevation.sm,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  insightTitle: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
  },
  insightText: {
    fontSize: Theme.typography.fontSize.md,
    color: Theme.colors.textSecondary,
    lineHeight: 22,
  },
  recSection: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: Theme.typography.fontSize.lg,
    fontWeight: Theme.typography.fontWeight.bold,
    color: Theme.colors.text,
    marginBottom: 12,
  },
  recItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: 16,
    marginBottom: 10,
    gap: 14,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    ...Theme.elevation.xs,
  },
  recIcon: {
    width: 44,
    height: 44,
    borderRadius: Theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recContent: {
    flex: 1,
  },
  recTitle: {
    fontSize: Theme.typography.fontSize.md,
    fontWeight: Theme.typography.fontWeight.semibold,
    color: Theme.colors.text,
    marginBottom: 4,
  },
  recDesc: {
    fontSize: Theme.typography.fontSize.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 18,
  },
});
