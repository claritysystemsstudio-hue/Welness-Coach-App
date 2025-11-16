import React, { useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';

const HomeScreen: React.FC = () => {
  const { theme } = useTheme();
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

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient colors={theme.colors.gradient} style={StyleSheet.absoluteFillObject as any} />

      <Animated.View style={[styles.hero, { backgroundColor: theme.colors.card }, heroStyle]}>
        <Ionicons name="heart" size={36} color={theme.colors.primary} />
        <Text style={[styles.title, { color: theme.colors.text }]}>Welcome to Your Wellness Journey</Text>
        <Text style={[styles.subtitle, { color: theme.colors.muted }]}>Small steps. Meaningful progress.</Text>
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
});

export default HomeScreen;
