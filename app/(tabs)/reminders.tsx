import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { usePlants } from '../../context/PlantContext';
import { COLORS, PLANT_TYPES } from '../../constants/hydroponics';
import { generateReminders } from '../../utils/plantHelpers';
import ReminderItem from '../../components/ReminderItem';

export default function RemindersScreen() {
  const { plants, completedReminders, toggleReminder } = usePlants();

  if (plants.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🔔</Text>
        <Text style={styles.emptyTitle}>Belum ada pengingat</Text>
        <Text style={styles.emptySubtitle}>Tambahkan tanaman terlebih dahulu</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {plants.map(plant => {
        const plantReminders = generateReminders(plant).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        
        if (plantReminders.length === 0) return null;

        const plantType = PLANT_TYPES.find(p => p.id === plant.typeId);

        return (
          <View key={plant.id} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{plantType?.icon || '🌿'} {plant.name}</Text>
              <View style={styles.countBadge}><Text style={styles.countText}>{plantReminders.length}</Text></View>
            </View>
            {plantReminders.map(r => (
              <ReminderItem key={r.id} reminder={r} completed={completedReminders.includes(r.id)} onToggle={() => toggleReminder(r.id)} />
            ))}
          </View>
        );
      })}
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background, padding: 32 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center' },
  section: { marginBottom: 20, backgroundColor: 'rgba(19, 42, 24, 0.4)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginRight: 8, flex: 1 },
  countBadge: { backgroundColor: COLORS.primaryLight, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  countText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
});
