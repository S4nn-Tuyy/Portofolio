import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePlants } from '../../context/PlantContext';
import { COLORS, PLANT_TYPES, HYDROPONIC_METHODS } from '../../constants/hydroponics';
import { getPlantAge, getCurrentPhase, getGrowthProgress, formatDate, generateReminders } from '../../utils/plantHelpers';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlant, deletePlant } = usePlants();
  const router = useRouter();
  const plant = getPlant(id || '');

  if (!plant) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>❌</Text>
        <Text style={styles.errorText}>Tanaman tidak ditemukan</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const plantType = PLANT_TYPES.find(p => p.id === plant.typeId);
  const method = HYDROPONIC_METHODS.find(m => m.id === plant.methodId);
  const age = getPlantAge(plant.plantedDate);
  const phase = getCurrentPhase(plant.typeId, plant.plantedDate);
  const progress = getGrowthProgress(plant.typeId, plant.plantedDate);
  const reminders = generateReminders(plant);
  const latestCondition = plant.conditions.length > 0 ? plant.conditions[plant.conditions.length - 1] : null;

  const handleDelete = () => {
    Alert.alert('Hapus Tanaman', `Yakin ingin menghapus "${plant.name}"?`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => { await deletePlant(plant.id); router.back(); } },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Text style={styles.plantIcon}>{plantType?.icon || '🌱'}</Text>
          <View style={styles.headerInfo}>
            <Text style={styles.plantName}>{plant.name}</Text>
            <Text style={styles.plantType}>{plantType?.name} • {method?.name?.split('(')[0].trim()}</Text>
          </View>
          <StatusBadge status={plant.status} size="medium" />
        </View>
        <Text style={styles.plantedDate}>🗓️ Ditanam: {formatDate(plant.plantedDate)}</Text>
        {plant.notes ? <Text style={styles.notes}>📝 {plant.notes}</Text> : null}
      </View>

      {/* Growth Progress */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 Progress Pertumbuhan</Text>
        <View style={styles.ageRow}>
          <View style={styles.ageStat}>
            <Text style={styles.ageNumber}>{age}</Text>
            <Text style={styles.ageLabel}>Hari</Text>
          </View>
          <View style={styles.ageDivider} />
          <View style={styles.ageStat}>
            <Text style={[styles.ageNumber, { color: phase?.color || COLORS.primaryLight }]}>{phase?.name || '-'}</Text>
            <Text style={styles.ageLabel}>Fase</Text>
          </View>
          <View style={styles.ageDivider} />
          <View style={styles.ageStat}>
            <Text style={styles.ageNumber}>{progress}%</Text>
            <Text style={styles.ageLabel}>Selesai</Text>
          </View>
        </View>
        <ProgressBar progress={progress} height={10} showLabel phaseColor={phase?.color} phaseName={phase?.name} />
        {/* Phase Timeline */}
        <View style={styles.phases}>
          {plantType?.phases.map((p, i) => (
            <View key={i} style={styles.phaseItem}>
              <View style={[styles.phaseDot, { backgroundColor: age >= p.startDay ? p.color : COLORS.border }]} />
              <Text style={[styles.phaseText, age >= p.startDay && age <= p.endDay && styles.phaseTextActive]}>{p.name}</Text>
              <Text style={styles.phaseDays}>({p.startDay}-{p.endDay}d)</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Latest Condition */}
      {latestCondition && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔬 Kondisi Terakhir</Text>
          {latestCondition.photoUri && (
             <Image source={{ uri: latestCondition.photoUri }} style={styles.latestPhoto} />
          )}
          {latestCondition.height && <Text style={styles.condInfo}>📏 Tinggi: {latestCondition.height} cm</Text>}
          <Text style={styles.condInfo}>🍃 Warna daun: {latestCondition.leafColor}</Text>
          <Text style={styles.condInfo}>📋 Kondisi: {latestCondition.generalCondition}</Text>
          {latestCondition.aiAnalysis && (
            <View style={styles.aiBox}>
              <Text style={styles.aiTitle}>🤖 Analisis AI</Text>
              <Text style={styles.aiCondition}>{latestCondition.aiAnalysis.condition}</Text>
              {latestCondition.aiAnalysis.possibleCauses.length > 0 && (
                <View>
                  <Text style={styles.aiSubtitle}>Kemungkinan penyebab:</Text>
                  {latestCondition.aiAnalysis.possibleCauses.map((c, i) => <Text key={i} style={styles.aiItem}>• {c}</Text>)}
                </View>
              )}
              <Text style={styles.aiSubtitle}>Rekomendasi:</Text>
              {latestCondition.aiAnalysis.recommendations.map((r, i) => <Text key={i} style={styles.aiItem}>• {r}</Text>)}
            </View>
          )}
        </View>
      )}

      {/* Upcoming Reminders */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔔 Jadwal Perawatan</Text>
        {reminders.map(r => (
          <View key={r.id} style={styles.reminderRow}>
            <Text style={styles.reminderIcon}>{r.icon}</Text>
            <Text style={styles.reminderTask}>{r.task}</Text>
          </View>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push({ pathname: '/plant/condition', params: { plantId: plant.id } })}>
          <Text style={styles.actionIcon}>📋</Text>
          <Text style={styles.actionText}>Input Kondisi</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push({ pathname: '/plant/history', params: { plantId: plant.id } })}>
          <Text style={styles.actionIcon}>📈</Text>
          <Text style={styles.actionText}>Riwayat</Text>
        </TouchableOpacity>
      </View>

      {/* Step by Step Guide Button */}
      <TouchableOpacity 
        style={styles.guideBtn} 
        onPress={() => router.push({ pathname: '/plant/step-by-step', params: { plantId: plant.id } })}
      >
        <Text style={styles.guideBtnIcon}>📖</Text>
        <Text style={styles.guideBtnText}>Panduan Budidaya Hari Ini</Text>
      </TouchableOpacity>

      {/* Delete Button */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>🗑️ Hapus Tanaman</Text>
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  errorIcon: { fontSize: 48, marginBottom: 12 },
  errorText: { fontSize: 16, color: COLORS.textMuted },
  backBtn: { marginTop: 16, padding: 12 },
  backBtnText: { color: COLORS.primaryLight, fontSize: 14, fontWeight: '600' },
  headerCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  plantIcon: { fontSize: 40, marginRight: 14 },
  headerInfo: { flex: 1 },
  plantName: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 2 },
  plantType: { fontSize: 13, color: COLORS.textMuted },
  plantedDate: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
  notes: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  card: { backgroundColor: COLORS.card, borderRadius: 14, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 14 },
  ageRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: COLORS.surface, borderRadius: 10, padding: 12 },
  ageStat: { flex: 1, alignItems: 'center' },
  ageNumber: { fontSize: 20, fontWeight: '800', color: COLORS.primaryLight },
  ageLabel: { fontSize: 10, color: COLORS.textMuted, textTransform: 'uppercase', marginTop: 2 },
  ageDivider: { width: 1, height: 28, backgroundColor: COLORS.border },
  phases: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  phaseItem: { flexDirection: 'row', alignItems: 'center' },
  phaseDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  phaseText: { fontSize: 11, color: COLORS.textMuted, marginRight: 2 },
  phaseTextActive: { color: COLORS.text, fontWeight: '600' },
  phaseDays: { fontSize: 9, color: COLORS.textMuted },
  condInfo: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 6 },
  aiBox: { backgroundColor: COLORS.surface, borderRadius: 10, padding: 12, marginTop: 10 },
  aiTitle: { fontSize: 14, fontWeight: '700', color: COLORS.primaryLight, marginBottom: 8 },
  aiCondition: { fontSize: 13, color: COLORS.text, fontWeight: '600', marginBottom: 8 },
  aiSubtitle: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginTop: 8, marginBottom: 4 },
  aiItem: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3, paddingLeft: 4 },
  reminderRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  reminderIcon: { fontSize: 18, marginRight: 10 },
  reminderTask: { fontSize: 14, color: COLORS.textSecondary },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  actionBtn: { flex: 1, backgroundColor: COLORS.card, borderRadius: 14, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: COLORS.primaryLight },
  actionIcon: { fontSize: 28, marginBottom: 6 },
  actionText: { fontSize: 13, fontWeight: '600', color: COLORS.primaryLight },
  deleteBtn: { backgroundColor: 'rgba(244, 67, 54, 0.1)', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(244, 67, 54, 0.3)' },
  deleteBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.danger },
  latestPhoto: { width: '100%', height: 150, borderRadius: 10, marginBottom: 12, backgroundColor: COLORS.surface },
  guideBtn: { flexDirection: 'row', backgroundColor: 'rgba(255, 152, 0, 0.1)', borderRadius: 14, padding: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 14, borderWidth: 1, borderColor: COLORS.accent },
  guideBtnIcon: { fontSize: 20, marginRight: 10 },
  guideBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.accent },
});
