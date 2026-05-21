import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePlants } from '../../context/PlantContext';
import { COLORS } from '../../constants/hydroponics';
import { generateCultivationGuide, getPlantAge } from '../../utils/plantHelpers';

export default function StepByStepScreen() {
  const { plantId } = useLocalSearchParams<{ plantId: string }>();
  const { getPlant } = usePlants();
  const router = useRouter();
  const plant = getPlant(plantId || '');
  const scrollViewRef = useRef<ScrollView>(null);

  if (!plant) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Tanaman tidak ditemukan</Text>
      </View>
    );
  }

  const age = getPlantAge(plant.plantedDate);
  const guideSteps = generateCultivationGuide(plant);

  // Scroll to "Today" element
  const todayStepIndex = guideSteps.findIndex(s => s.isToday);
  
  useEffect(() => {
    if (todayStepIndex > 0 && scrollViewRef.current) {
       setTimeout(() => {
          scrollViewRef.current?.scrollTo({ y: todayStepIndex * 120, animated: true });
       }, 500);
    }
  }, [todayStepIndex]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📖 Panduan Budidaya</Text>
        <Text style={styles.subtitle}>{plant.name} • Hari ke-{age}</Text>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        contentContainerStyle={styles.content} 
        showsVerticalScrollIndicator={false}
      >
        {guideSteps.length === 0 ? (
          <Text style={styles.emptyText}>Panduan tidak tersedia untuk jenis tanaman ini.</Text>
        ) : (
          guideSteps.map((step, index) => {
            const isLast = index === guideSteps.length - 1;
            
            return (
              <View key={step.id} style={styles.stepRow}>
                {/* Timeline */}
                <View style={styles.timeline}>
                  <View style={[
                    styles.dot, 
                    step.isCompleted && styles.dotCompleted,
                    step.isToday && styles.dotToday,
                  ]}>
                    <Text style={styles.dotIcon}>{step.isCompleted ? '✓' : ''}</Text>
                  </View>
                  {!isLast && <View style={[styles.line, step.isCompleted && styles.lineCompleted]} />}
                </View>

                {/* Content */}
                <View style={[
                  styles.card, 
                  step.isToday && styles.cardToday,
                  !step.isCompleted && !step.isToday && styles.cardFuture
                ]}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.dayBadge, step.isToday && styles.dayBadgeToday]}>
                      Hari {step.day}
                    </Text>
                    <Text style={styles.stepTitle}>{step.icon} {step.title}</Text>
                  </View>
                  <Text style={[
                    styles.stepDesc,
                    !step.isCompleted && !step.isToday && styles.stepDescFuture
                  ]}>
                    {step.description}
                  </Text>
                  {step.isToday && (
                    <View style={styles.todayLabel}>
                      <Text style={styles.todayText}>Tugas Hari Ini</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 16, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.primaryLight, fontWeight: '600' },
  content: { padding: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  errorText: { fontSize: 16, color: COLORS.textMuted },
  emptyText: { color: COLORS.textMuted, textAlign: 'center', marginTop: 40 },
  
  stepRow: { flexDirection: 'row', marginBottom: 0 },
  timeline: { width: 40, alignItems: 'center' },
  dot: { width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center', marginTop: 16, zIndex: 2 },
  dotCompleted: { backgroundColor: COLORS.primaryLight },
  dotToday: { backgroundColor: COLORS.accent, transform: [{ scale: 1.2 }], borderWidth: 2, borderColor: COLORS.background },
  dotIcon: { color: COLORS.background, fontSize: 10, fontWeight: 'bold' },
  line: { width: 2, flex: 1, backgroundColor: COLORS.border, marginVertical: -4, zIndex: 1 },
  lineCompleted: { backgroundColor: COLORS.primaryLight },
  
  card: { flex: 1, backgroundColor: COLORS.card, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  cardToday: { borderColor: COLORS.accent, backgroundColor: 'rgba(255, 152, 0, 0.1)', shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  cardFuture: { opacity: 0.6 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dayBadge: { backgroundColor: COLORS.surface, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginRight: 8 },
  dayBadgeToday: { backgroundColor: COLORS.accent, color: COLORS.background },
  stepTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: COLORS.text },
  stepDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
  stepDescFuture: { color: COLORS.textMuted },
  todayLabel: { alignSelf: 'flex-start', marginTop: 12, backgroundColor: 'rgba(255, 152, 0, 0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  todayText: { color: COLORS.accent, fontSize: 11, fontWeight: '800' }
});
