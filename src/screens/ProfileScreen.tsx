import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, withSequence } from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { GoalOption, FitnessLevel, Focus, useUser } from '../contexts/UserContext';

const goalOptions: GoalOption[] = [
  'Weight Loss',
  'Stress Reduction',
  'Better Sleep',
  'Muscle Gain',
  'Flexibility',
  'Mental Clarity',
];

const fitnessLevels: FitnessLevel[] = ['beginner', 'intermediate', 'advanced'];
const focusOptions: Focus[] = ['physical', 'mental', 'both'];

const ProfileScreen: React.FC = () => {
  const { theme } = useTheme();
  const { profile, dispatch } = useUser();
  const navigation = useNavigation();

  const [name, setName] = useState(profile.name);
  const [ageText, setAgeText] = useState(profile.age ? String(profile.age) : '');
  const [goals, setGoals] = useState<GoalOption[]>(profile.goals);
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>(profile.preferences.fitnessLevel);
  const [focus, setFocus] = useState<Focus>(profile.preferences.focus);

  const waveScale = useSharedValue(1);

  useEffect(() => {
    setName(profile.name);
    setAgeText(profile.age ? String(profile.age) : '');
    setGoals(profile.goals);
    setFitnessLevel(profile.preferences.fitnessLevel);
    setFocus(profile.preferences.focus);
  }, [profile]);

  const toggleGoal = (g: GoalOption) => {
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const validate = (): boolean => {
    if (!name.trim()) {
      Toast.show({ type: 'error', text1: 'Name required', text2: 'Please enter your name' });
      return false;
    }
    const age = parseInt(ageText, 10);
    if (!ageText || isNaN(age) || age < 1 || age > 120) {
      Toast.show({ type: 'error', text1: 'Invalid age', text2: 'Please enter a valid age (1-120)' });
      return false;
    }
    if (goals.length === 0) {
      Toast.show({ type: 'error', text1: 'Goals required', text2: 'Please select at least one goal' });
      return false;
    }
    return true;
  };

  const onSubmit = async () => {
    if (!validate()) return;

    waveScale.value = withSequence(
      withTiming(1.05, { duration: 200, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 300, easing: Easing.elastic(1) })
    );

    const age = parseInt(ageText, 10);
    dispatch({ type: 'SET_PROFILE', payload: { name, age, goals, preferences: { fitnessLevel, focus } } });

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Toast.show({ type: 'success', text1: 'Profile saved!', text2: `Welcome, ${name}` });

    setTimeout(() => {
      navigation.navigate('Home' as never);
    }, 800);
  };

  const buttonStyle = useAnimatedStyle(() => ({ transform: [{ scale: waveScale.value }] }));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient colors={theme.colors.gradient} style={StyleSheet.absoluteFillObject as any} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Complete Your Profile</Text>
        <Text style={[styles.subtitle, { color: theme.colors.muted }]}>
          Tell us about yourself to personalize your wellness journey
        </Text>

        <Text style={[styles.label, { color: theme.colors.muted }]}>Name</Text>
        <TextInput
          placeholder="Your name"
          placeholderTextColor={theme.colors.muted}
          value={name}
          onChangeText={setName}
          style={[styles.input, { backgroundColor: theme.colors.card, color: theme.colors.text, borderColor: theme.colors.border }]}
        />

        <Text style={[styles.label, { color: theme.colors.muted }]}>Age</Text>
        <TextInput
          placeholder="Your age"
          placeholderTextColor={theme.colors.muted}
          keyboardType="number-pad"
          value={ageText}
          onChangeText={setAgeText}
          style={[styles.input, { backgroundColor: theme.colors.card, color: theme.colors.text, borderColor: theme.colors.border }]}
        />

        <Text style={[styles.label, { color: theme.colors.muted }]}>Wellness Goals</Text>
        <View style={styles.chipsRow}>
          {goalOptions.map((g) => {
            const selected = goals.includes(g);
            return (
              <TouchableOpacity
                key={g}
                accessibilityLabel={`Goal ${g}`}
                onPress={() => toggleGoal(g)}
                style={[styles.chip, { backgroundColor: selected ? theme.colors.primary : theme.colors.card, borderColor: theme.colors.border }]}
              >
                <Text style={[styles.chipText, { color: selected ? theme.colors.buttonText : theme.colors.text }]}>{g}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.colors.muted }]}>Fitness Level</Text>
        <View style={styles.chipsRow}>
          {fitnessLevels.map((lvl) => {
            const selected = fitnessLevel === lvl;
            return (
              <TouchableOpacity
                key={lvl}
                accessibilityLabel={`Fitness level ${lvl}`}
                onPress={() => setFitnessLevel(lvl)}
                style={[styles.chip, { backgroundColor: selected ? theme.colors.primary : theme.colors.card, borderColor: theme.colors.border }]}
              >
                <Text style={[styles.chipText, { color: selected ? theme.colors.buttonText : theme.colors.text }]}>{lvl}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.colors.muted }]}>Focus Area</Text>
        <View style={styles.chipsRow}>
          {focusOptions.map((foc) => {
            const selected = focus === foc;
            return (
              <TouchableOpacity
                key={foc}
                accessibilityLabel={`Focus ${foc}`}
                onPress={() => setFocus(foc)}
                style={[styles.chip, { backgroundColor: selected ? theme.colors.primary : theme.colors.card, borderColor: theme.colors.border }]}
              >
                <Text style={[styles.chipText, { color: selected ? theme.colors.buttonText : theme.colors.text }]}>{foc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Animated.View style={buttonStyle}>
          <TouchableOpacity accessibilityLabel="Save Profile" onPress={onSubmit} style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.primary]}
              style={StyleSheet.absoluteFillObject as any}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <Text style={[styles.saveText, { color: theme.colors.buttonText }]}>Save Profile</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontFamily: 'Roboto_700Bold', marginBottom: 8, marginTop: 12 },
  subtitle: { fontSize: 14, fontFamily: 'Roboto_400Regular', marginBottom: 24 },
  label: { fontSize: 14, marginTop: 16, marginBottom: 8, fontFamily: 'Roboto_500Medium' },
  input: { borderRadius: 12, padding: 14, borderWidth: 1, fontSize: 16, fontFamily: 'Roboto_400Regular' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1 },
  chipText: { fontSize: 14, fontFamily: 'Roboto_500Medium' },
  saveBtn: {
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  saveText: { fontSize: 18, fontFamily: 'Roboto_700Bold', zIndex: 1 },
});

export default ProfileScreen;
