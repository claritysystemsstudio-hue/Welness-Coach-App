import React, { useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { useUser } from '../contexts/UserContext';

const HomeScreen: React.FC = () => {
  const { theme } = useTheme();
  const { profile } = useUser();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.95);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
    scale.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, []);

  const heroStyle = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: scale.value }] }));

  const onPress = async (type: 'checkin' | 'plan') => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const hasProfile = profile.name && profile.age && profile.goals.length > 0;

  const getGreeting = () => {
    if (!hasProfile) {
      return {
        title: 'Welcome to Your Wellness Journey',
        subtitle: 'Complete your profile to get started with personalized wellness plans',
      };
    }

    const focusMap = {
      physical: 'physical wellness',
      mental: 'mental wellness',
      both: 'holistic wellness',
    };

    return {
      title: `Hey ${profile.name}, ready for your ${focusMap[profile.preferences.focus]} session?`,
      subtitle: `Let's work on: ${profile.goals.slice(0, 2).join(', ')}${profile.goals.length > 2 ? '...' : ''}`,
    };
  };

  const greeting = getGreeting();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient colors={theme.colors.gradient} style={StyleSheet.absoluteFillObject as any} />

      <Animated.View style={[styles.hero, { backgroundColor: theme.colors.card }, heroStyle]}>
        <Ionicons name="heart" size={36} color={theme.colors.primary} />
        <Text style={[styles.title, { color: theme.colors.text }]}>{greeting.title}</Text>
        <Text style={[styles.subtitle, { color: theme.colors.muted }]}>{greeting.subtitle}</Text>
      </Animated.View>

      <View style={styles.actions}>
        <TouchableOpacity accessibilityLabel="Start Daily Check-In" onPress={() => onPress('checkin')} style={[styles.button, { backgroundColor: theme.colors.primary }]}>
          <Ionicons name="pulse" size={20} color={theme.colors.buttonText} />
          <Text style={[styles.buttonText, { color: theme.colors.buttonText }]}>Start Daily Check-In</Text>
        </TouchableOpacity>

        <TouchableOpacity accessibilityLabel="Generate Plan" onPress={() => onPress('plan')} style={[styles.button, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1 }]}>
          <Ionicons name="sparkles" size={20} color={theme.colors.primary} />
          <Text style={[styles.buttonText, { color: theme.colors.text }]}>Generate Plan</Text>
        </TouchableOpacity>
      </View>

      {hasProfile && (
        <View style={[styles.statsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statsTitle, { color: theme.colors.text }]}>Your Profile</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.colors.muted }]}>Fitness Level</Text>
              <Text style={[styles.statValue, { color: theme.colors.primary }]}>{profile.preferences.fitnessLevel}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.colors.muted }]}>Goals</Text>
              <Text style={[styles.statValue, { color: theme.colors.primary }]}>{profile.goals.length}</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  hero: {
    marginTop: 24,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', fontFamily: 'Roboto_700Bold' },
  subtitle: { fontSize: 14, textAlign: 'center', fontFamily: 'Roboto_400Regular' },
  actions: { marginTop: 28, gap: 12 },
  button: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' },
  buttonText: { fontSize: 16, fontFamily: 'Roboto_500Medium' },
  statsCard: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statsTitle: { fontSize: 16, fontFamily: 'Roboto_700Bold', marginBottom: 12 },
  statsRow: { flexDirection: 'row', gap: 16 },
  statItem: { flex: 1 },
  statLabel: { fontSize: 12, fontFamily: 'Roboto_400Regular', marginBottom: 4 },
  statValue: { fontSize: 18, fontFamily: 'Roboto_700Bold', textTransform: 'capitalize' },
});

export default HomeScreen;
