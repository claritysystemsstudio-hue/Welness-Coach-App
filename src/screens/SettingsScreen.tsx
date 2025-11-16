import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const SettingsScreen: React.FC = () => {
  const { theme, colorScheme, toggleTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.row, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Dark Mode</Text>
        <Switch accessibilityLabel="Toggle Theme" value={colorScheme === 'dark'} onValueChange={toggleTheme} />
      </View>
      <View style={[styles.row, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.label, { color: theme.colors.text }]}>App Version</Text>
        <Text style={[styles.value, { color: theme.colors.muted }]}>0.1.0</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 12, borderWidth: 1 },
  label: { fontSize: 16, fontFamily: 'Roboto_500Medium' },
  value: { fontSize: 14, fontFamily: 'Roboto_400Regular' },
});

export default SettingsScreen;
