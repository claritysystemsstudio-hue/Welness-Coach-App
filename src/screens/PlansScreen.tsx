import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const data = Array.from({ length: 6 }).map((_, i) => ({ id: `plan-${i}`, title: `Plan #${i + 1}`, subtitle: 'Your future AI-generated plan' }));

const PlansScreen: React.FC = () => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        contentContainerStyle={{ padding: 16, gap: 12 }}
        data={data}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.title, { color: theme.colors.text }]}>{item.title}</Text>
            <Text style={[styles.subtitle, { color: theme.colors.muted }]}>{item.subtitle}</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1 },
  title: { fontSize: 16, fontFamily: 'Roboto_700Bold' },
  subtitle: { fontSize: 12, marginTop: 4, fontFamily: 'Roboto_400Regular' },
});

export default PlansScreen;
