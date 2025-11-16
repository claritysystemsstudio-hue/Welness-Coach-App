import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { Goals, useUser } from '../contexts/UserContext';

const goalOptions: Goals[] = ['fitness', 'mental health', 'nutrition', 'sleep'];

const ProfileScreen: React.FC = () => {
  const { theme } = useTheme();
  const { profile, updateProfile } = useUser();

  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [goals, setGoals] = useState<Goals[]>(profile.goals);

  const toggleGoal = (g: Goals) => {
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const onSubmit = async () => {
    updateProfile({ name, age, goals });
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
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
        value={age}
        onChangeText={setAge}
        style={[styles.input, { backgroundColor: theme.colors.card, color: theme.colors.text, borderColor: theme.colors.border }]}
      />

      <Text style={[styles.label, { color: theme.colors.muted }]}>Goals</Text>
      <View style={styles.goalsRow}>
        {goalOptions.map((g) => {
          const selected = goals.includes(g);
          return (
            <TouchableOpacity key={g} accessibilityLabel={`Goal ${g}`} onPress={() => toggleGoal(g)} style={[styles.chip, { backgroundColor: selected ? theme.colors.primary : theme.colors.card, borderColor: theme.colors.border }]}>
              <Text style={{ color: selected ? theme.colors.buttonText : theme.colors.text, fontFamily: 'Roboto_500Medium' }}>{g}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity accessibilityLabel="Save Profile" onPress={onSubmit} style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}>
        <Text style={[styles.saveText, { color: theme.colors.buttonText }]}>Save</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 10 },
  label: { fontSize: 12, marginTop: 8, marginBottom: 6, fontFamily: 'Roboto_400Regular' },
  input: { borderRadius: 12, padding: 14, borderWidth: 1, fontSize: 16, fontFamily: 'Roboto_400Regular' },
  goalsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1 },
  saveBtn: { marginTop: 16, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  saveText: { fontSize: 16, fontFamily: 'Roboto_700Bold' },
});

export default ProfileScreen;
