import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Card } from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import * as Progress from 'react-native-progress';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { usePlans } from '../contexts/PlansContext';
import { useTracking } from '../contexts/TrackingContext';
import { WellnessPlan, PlanSection } from '../services/aiService';

const AnimatedProgressCircle = Animated.createAnimatedComponent(Progress.Circle);

const PlanCard: React.FC<{ plan: WellnessPlan }> = ({ plan }) => {
  const { theme } = useTheme();
  const { getTodayLog } = useTracking();
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});

  const toggleSection = (sectionTitle: string) => {
    setExpandedSections((prev) => ({ ...prev, [sectionTitle]: !prev[sectionTitle] }));
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const todayLog = getTodayLog();
  const allPlanTasks = plan.sections.flatMap((s) => s.items);
  const completedCount = todayLog ? todayLog.completedTasks.filter((t) => allPlanTasks.includes(t)).length : 0;
  const totalCount = Math.min(allPlanTasks.length, 15);
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  const progressValue = useSharedValue(0);

  useEffect(() => {
    progressValue.value = withTiming(progress, { duration: 1200, easing: Easing.out(Easing.cubic) });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => ({ progress: progressValue.value }));

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.card }]} elevation={2}>
      <View style={styles.cardHeader}>
        <Ionicons name="sparkles" size={24} color={theme.colors.primary} />
        <View style={styles.cardHeaderText}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{plan.title}</Text>
          <Text style={[styles.cardDate, { color: theme.colors.muted }]}>Generated on {formatDate(plan.createdAt)}</Text>
        </View>
      </View>

      {todayLog && totalCount > 0 && (
        <View style={[styles.progressRow, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
          <AnimatedProgressCircle
            size={60}
            indeterminate={false}
            animatedProps={animatedProps as any}
            color={theme.colors.primary}
            unfilledColor={theme.colors.border}
            borderWidth={0}
            thickness={6}
            showsText
            formatText={() => `${Math.round(progress * 100)}%`}
            textStyle={{ fontSize: 12, fontFamily: 'Roboto_700Bold', color: theme.colors.text }}
          />
          <View style={styles.progressText}>
            <Text style={[styles.progressTitle, { color: theme.colors.text }]}>Today's Progress</Text>
            <Text style={[styles.progressSubtitle, { color: theme.colors.muted }]}>
              {completedCount} of {totalCount} tasks completed
            </Text>
          </View>
        </View>
      )}

      <View style={styles.sectionsContainer}>
        {plan.sections.map((section: PlanSection) => {
          const isExpanded = expandedSections[section.title];
          return (
            <View key={section.title} style={[styles.section, { borderColor: theme.colors.border }]}>
              <TouchableOpacity
                accessibilityLabel={`${section.title} section`}
                onPress={() => toggleSection(section.title)}
                style={styles.sectionHeader}
              >
                <View style={styles.sectionHeaderLeft}>
                  <Ionicons name={section.icon as any} size={20} color={theme.colors.primary} />
                  <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{section.title}</Text>
                </View>
                <Ionicons
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={theme.colors.muted}
                />
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.sectionContent}>
                  {section.items.map((item: string, idx: number) => {
                    const isCompleted = todayLog?.completedTasks.includes(item);
                    return (
                      <View key={idx} style={styles.itemRow}>
                        <Ionicons
                          name={isCompleted ? 'checkmark-circle' : 'checkmark-circle-outline'}
                          size={16}
                          color={isCompleted ? theme.colors.primary : theme.colors.muted}
                        />
                        <Text
                          style={[
                            styles.itemText,
                            { color: isCompleted ? theme.colors.muted : theme.colors.text },
                            isCompleted && styles.itemTextCompleted,
                          ]}
                        >
                          {item}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </Card>
  );
};

const PlansScreen: React.FC = () => {
  const { theme } = useTheme();
  const { plans } = usePlans();
  const { dailyLogs, getStreak } = useTracking();

  const streak = getStreak();
  const todayLog = dailyLogs.find((l) => l.date === new Date().toISOString().split('T')[0]);

  const last7Days = [...dailyLogs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  const avgMood = last7Days.length > 0
    ? Math.round((last7Days.reduce((sum, log) => sum + log.mood, 0) / last7Days.length) * 10) / 10
    : 0;

  if (plans.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient colors={theme.colors.gradient} style={StyleSheet.absoluteFillObject as any} />
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={80} color={theme.colors.muted} />
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No Plans Yet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.colors.muted }]}>
            Generate your first personalized wellness plan from the Home screen
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient colors={theme.colors.gradient} style={StyleSheet.absoluteFillObject as any} />
      <FlatList
        contentContainerStyle={styles.listContent}
        data={plans}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <View style={[styles.statsHeader, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.statsHeaderTitle, { color: theme.colors.text }]}>Your Wellness Tracking</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Ionicons name="flame" size={32} color={theme.colors.primary} />
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>{streak}</Text>
                <Text style={[styles.statLabel, { color: theme.colors.muted }]}>Day Streak</Text>
              </View>
              {todayLog && (
                <View style={styles.statBox}>
                  <Text style={styles.moodEmoji}>{['😭', '😢', '😟', '😕', '😐', '🙂', '😊', '😃', '😄', '🤩'][todayLog.mood - 1]}</Text>
                  <Text style={[styles.statValue, { color: theme.colors.primary }]}>{todayLog.mood}/10</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.muted }]}>Today's Mood</Text>
                </View>
              )}
              {last7Days.length > 0 && (
                <View style={styles.statBox}>
                  <Ionicons name="trending-up" size={32} color={theme.colors.primary} />
                  <Text style={[styles.statValue, { color: theme.colors.primary }]}>{avgMood}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.muted }]}>7-Day Avg Mood</Text>
                </View>
              )}
            </View>
          </View>
        }
        renderItem={({ item }) => <PlanCard plan={item} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 16, gap: 16 },
  statsHeader: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  statsHeaderTitle: { fontSize: 20, fontFamily: 'Roboto_700Bold', marginBottom: 16 },
  statsGrid: { flexDirection: 'row', gap: 12 },
  statBox: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 24, fontFamily: 'Roboto_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Roboto_400Regular', textAlign: 'center' },
  moodEmoji: { fontSize: 32 },
  card: { borderRadius: 16, padding: 16, shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  cardHeaderText: { flex: 1 },
  cardTitle: { fontSize: 18, fontFamily: 'Roboto_700Bold', marginBottom: 4 },
  cardDate: { fontSize: 12, fontFamily: 'Roboto_400Regular' },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  progressText: { flex: 1 },
  progressTitle: { fontSize: 16, fontFamily: 'Roboto_700Bold', marginBottom: 4 },
  progressSubtitle: { fontSize: 12, fontFamily: 'Roboto_400Regular' },
  sectionsContainer: { gap: 8 },
  section: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12 },
  sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 16, fontFamily: 'Roboto_500Medium' },
  sectionContent: { paddingHorizontal: 12, paddingBottom: 12, gap: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  itemText: { flex: 1, fontSize: 14, fontFamily: 'Roboto_400Regular', lineHeight: 20 },
  itemTextCompleted: { textDecorationLine: 'line-through' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 24, fontFamily: 'Roboto_700Bold', marginTop: 16, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, fontFamily: 'Roboto_400Regular', textAlign: 'center', lineHeight: 20 },
});

export default PlansScreen;
