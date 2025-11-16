import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Card } from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';
import { usePlans } from '../contexts/PlansContext';
import { WellnessPlan, PlanSection } from '../services/aiService';

const PlanCard: React.FC<{ plan: WellnessPlan }> = ({ plan }) => {
  const { theme } = useTheme();
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});

  const toggleSection = (sectionTitle: string) => {
    setExpandedSections((prev) => ({ ...prev, [sectionTitle]: !prev[sectionTitle] }));
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.card }]} elevation={2}>
      <View style={styles.cardHeader}>
        <Ionicons name="sparkles" size={24} color={theme.colors.primary} />
        <View style={styles.cardHeaderText}>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{plan.title}</Text>
          <Text style={[styles.cardDate, { color: theme.colors.muted }]}>Generated on {formatDate(plan.createdAt)}</Text>
        </View>
      </View>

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
                  {section.items.map((item: string, idx: number) => (
                    <View key={idx} style={styles.itemRow}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={theme.colors.primary} />
                      <Text style={[styles.itemText, { color: theme.colors.text }]}>{item}</Text>
                    </View>
                  ))}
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
        renderItem={({ item }) => <PlanCard plan={item} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 16, gap: 16 },
  card: { borderRadius: 16, padding: 16, shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  cardHeaderText: { flex: 1 },
  cardTitle: { fontSize: 18, fontFamily: 'Roboto_700Bold', marginBottom: 4 },
  cardDate: { fontSize: 12, fontFamily: 'Roboto_400Regular' },
  sectionsContainer: { gap: 8 },
  section: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12 },
  sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 16, fontFamily: 'Roboto_500Medium' },
  sectionContent: { paddingHorizontal: 12, paddingBottom: 12, gap: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  itemText: { flex: 1, fontSize: 14, fontFamily: 'Roboto_400Regular', lineHeight: 20 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 24, fontFamily: 'Roboto_700Bold', marginTop: 16, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, fontFamily: 'Roboto_400Regular', textAlign: 'center', lineHeight: 20 },
});

export default PlansScreen;
