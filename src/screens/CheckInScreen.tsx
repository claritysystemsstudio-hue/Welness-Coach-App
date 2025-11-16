import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Slider from '@react-native-community/slider';
import Ionicons from '@expo/vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { useTracking } from '../contexts/TrackingContext';
import { usePlans } from '../contexts/PlansContext';

const moodEmojis = ['😭', '😢', '😟', '😕', '😐', '🙂', '😊', '😃', '😄', '🤩'];
const moodLabels = ['Terrible', 'Very Bad', 'Bad', 'Poor', 'Neutral', 'Okay', 'Good', 'Great', 'Excellent', 'Amazing'];

const CheckInScreen: React.FC = () => {
  const { theme } = useTheme();
  const { addLog, getTodayLog } = useTracking();
  const { plans } = usePlans();
  const navigation = useNavigation();

  const todayLog = getTodayLog();
  const [mood, setMood] = useState(todayLog?.mood ?? 5);
  const [completedTasks, setCompletedTasks] = useState<string[]>(todayLog?.completedTasks ?? []);

  const scale = useSharedValue(1);

  const latestPlan = plans[0];
  const allTasks: string[] = latestPlan
    ? latestPlan.sections.flatMap((section) => section.items.slice(0, 3))
    : [];

  const toggleTask = async (task: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedTasks((prev) => (prev.includes(task) ? prev.filter((t) => t !== task) : [...prev, task]));
  };

  const onSave = async () => {
    scale.value = withSequence(
      withTiming(1.05, { duration: 150 }),
      withTiming(1, { duration: 250, easing: Easing.elastic(1) })
    );

    const today = new Date().toISOString().split('T')[0];
    addLog({ date: today, mood, completedTasks });

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Toast.show({ type: 'success', text1: 'Check-In Saved!', text2: `Mood: ${moodLabels[mood - 1]}, ${completedTasks.length} tasks completed` });

    setTimeout(() => navigation.goBack(), 800);
  };

  const buttonStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient colors={theme.colors.gradient} style={StyleSheet.absoluteFillObject as any} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
          <Ionicons name="sparkles" size={32} color={theme.colors.primary} />
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Daily Check-In</Text>
          <Text style={[styles.headerSubtitle, { color: theme.colors.muted }]}>How are you feeling today?</Text>
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Your Mood</Text>
          <View style={styles.moodDisplay}>
            <Text style={styles.moodEmoji}>{moodEmojis[mood - 1]}</Text>
            <Text style={[styles.moodLabel, { color: theme.colors.primary }]}>{moodLabels[mood - 1]}</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={1}
            maximumValue={10}
            step={1}
            value={mood}
            onValueChange={setMood}
            minimumTrackTintColor={theme.colors.primary}
            maximumTrackTintColor={theme.colors.border}
            thumbTintColor={theme.colors.primary}
          />
          <View style={styles.sliderLabels}>
            <Text style={[styles.sliderLabelText, { color: theme.colors.muted }]}>1</Text>
            <Text style={[styles.sliderLabelText, { color: theme.colors.muted }]}>10</Text>
          </View>
        </View>

        {allTasks.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Today's Tasks</Text>
            <Text style={[styles.sectionSubtitle, { color: theme.colors.muted }]}>Mark tasks as completed</Text>
            <View style={styles.tasksList}>
              {allTasks.map((task, idx) => {
                const isCompleted = completedTasks.includes(task);
                return (
                  <TouchableOpacity
                    key={idx}
                    accessibilityLabel={`Task ${idx + 1}`}
                    onPress={() => toggleTask(task)}
                    style={[styles.taskItem, { borderColor: theme.colors.border }]}
                  >
                    <Ionicons
                      name={isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
                      size={24}
                      color={isCompleted ? theme.colors.primary : theme.colors.muted}
                    />
                    <Text
                      style={[
                        styles.taskText,
                        { color: isCompleted ? theme.colors.muted : theme.colors.text },
                        isCompleted && styles.taskTextCompleted,
                      ]}
                    >
                      {task}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <Animated.View style={buttonStyle}>
          <TouchableOpacity
            accessibilityLabel="Save Check-In"
            onPress={onSave}
            style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}
          >
            <Text style={[styles.saveBtnText, { color: theme.colors.buttonText }]}>Save Check-In</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  header: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  headerTitle: { fontSize: 24, fontFamily: 'Roboto_700Bold' },
  headerSubtitle: { fontSize: 14, fontFamily: 'Roboto_400Regular' },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  sectionTitle: { fontSize: 18, fontFamily: 'Roboto_700Bold', marginBottom: 8 },
  sectionSubtitle: { fontSize: 12, fontFamily: 'Roboto_400Regular', marginBottom: 12 },
  moodDisplay: { alignItems: 'center', marginVertical: 16 },
  moodEmoji: { fontSize: 72 },
  moodLabel: { fontSize: 20, fontFamily: 'Roboto_700Bold', marginTop: 8 },
  slider: { width: '100%', height: 40 },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  sliderLabelText: { fontSize: 12, fontFamily: 'Roboto_400Regular' },
  tasksList: { gap: 12, marginTop: 8 },
  taskItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1 },
  taskText: { flex: 1, fontSize: 14, fontFamily: 'Roboto_400Regular', lineHeight: 20 },
  taskTextCompleted: { textDecorationLine: 'line-through' },
  saveBtn: {
    marginTop: 8,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  saveBtnText: { fontSize: 18, fontFamily: 'Roboto_700Bold' },
});

export default CheckInScreen;
