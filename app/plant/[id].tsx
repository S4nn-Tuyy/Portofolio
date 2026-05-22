import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, Platform, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantContext';
import { COLORS, PLANT_TYPES, HYDROPONIC_METHODS } from '../../constants/hydroponics';
import { getPlantAge, getCurrentPhase, getGrowthProgress, formatDate, generateReminders } from '../../utils/plantHelpers';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlant, deletePlant } = usePlants();
  const router = useRouter();
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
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
  const reminders = generateReminders(plant);
  const latestCondition = plant.conditions.length > 0 ? plant.conditions[plant.conditions.length - 1] : null;

  // Growth Simulator State
  const [simulatedAge, setSimulatedAge] = useState(age);
  const [isSimulated, setIsSimulated] = useState(false);

  const currentSimulatedPhase = plantType?.phases.find(p => simulatedAge >= p.startDay && simulatedAge <= p.endDay) || plantType?.phases[(plantType?.phases.length || 1) - 1];
  const currentSimulatedProgress = Math.min(100, Math.floor((simulatedAge / (plantType?.growthDays || 30)) * 100));

  const handleDelete = () => {
    setConfirmModalVisible(true);
  };

  return (
    <>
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

      {/* Growth Progress & Simulator */}
      <View style={styles.card}>
        <View style={styles.simHeader}>
          <Text style={styles.cardTitle}>📊 Progress Pertumbuhan</Text>
          {isSimulated && (
            <TouchableOpacity 
              style={styles.simResetBtn} 
              onPress={() => {
                setSimulatedAge(age);
                setIsSimulated(false);
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.simResetBtnText}>Reset Asli</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.ageRow}>
          <View style={styles.ageStat}>
            <Text style={[styles.ageNumber, isSimulated && { color: '#E91E63' }]}>{simulatedAge}</Text>
            <Text style={styles.ageLabel}>{isSimulated ? 'Hari (Simulasi)' : 'Hari'}</Text>
          </View>
          <View style={styles.ageDivider} />
          <View style={styles.ageStat}>
            <Text style={[styles.ageNumber, { color: currentSimulatedPhase?.color || COLORS.primaryLight }]}>
              {currentSimulatedPhase?.name || '-'}
            </Text>
            <Text style={styles.ageLabel}>Fase</Text>
          </View>
          <View style={styles.ageDivider} />
          <View style={styles.ageStat}>
            <Text style={styles.ageNumber}>{currentSimulatedProgress}%</Text>
            <Text style={styles.ageLabel}>Selesai</Text>
          </View>
        </View>

        <ProgressBar 
          progress={currentSimulatedProgress} 
          height={10} 
          showLabel 
          phaseColor={currentSimulatedPhase?.color} 
          phaseName={currentSimulatedPhase?.name} 
        />

        {/* Interactive Simulation Controls */}
        <View style={styles.simControlsWrapper}>
          <Text style={styles.simControlsLabel}>🔮 Simulasi Umur Tanaman (Coba Klik):</Text>
          <View style={styles.simControlsRow}>
            <TouchableOpacity 
              style={styles.simStepBtn} 
              onPress={() => {
                setSimulatedAge(prev => Math.max(0, prev - 1));
                setIsSimulated(true);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="remove-circle" size={28} color="#587C71" />
            </TouchableOpacity>

            <View style={styles.simProgressBarWrapper}>
              <Text style={styles.simProgressDayText}>Hari ke-{simulatedAge}</Text>
            </View>

            <TouchableOpacity 
              style={styles.simStepBtn} 
              onPress={() => {
                setSimulatedAge(prev => Math.min(plantType?.growthDays || 30, prev + 1));
                setIsSimulated(true);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="add-circle" size={28} color="#587C71" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Phase Timeline with Tap-to-Preview */}
        <View style={styles.phases}>
          {plantType?.phases.map((p, i) => {
            const isCurrentPhase = simulatedAge >= p.startDay && simulatedAge <= p.endDay;
            const isCompleted = simulatedAge > p.endDay;

            return (
              <TouchableOpacity 
                key={i} 
                style={[styles.phaseItemInteractive, isCurrentPhase && styles.phaseItemInteractiveActive]}
                onPress={() => {
                  setSimulatedAge(p.startDay);
                  setIsSimulated(true);
                }}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.phaseDot, 
                  { backgroundColor: isCurrentPhase || isCompleted ? p.color : COLORS.border }
                ]} />
                <Text style={[
                  styles.phaseText, 
                  isCurrentPhase && styles.phaseTextActive
                ]}>
                  {p.name}
                </Text>
                <Text style={styles.phaseDays}>({p.startDay}-{p.endDay} h)</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Botanical Education Tips Card */}
        <View style={styles.simEduCard}>
          <View style={styles.simEduTitleRow}>
            <Ionicons name="bulb-outline" size={16} color="#587C71" style={{ marginRight: 6 }} />
            <Text style={styles.simEduTitle}>Panduan Perawatan Fase {currentSimulatedPhase?.name}:</Text>
          </View>
          <Text style={styles.simEduText}>
            {currentSimulatedPhase?.name === 'Semai' ? '🌱 Benih memerlukan kelembapan tinggi dan wadah gelap/cahaya tidak langsung. Jaga agar media tanam tetap lembap tetapi jangan becek. PPM air nutrisi berkisar antara 300-400 PPM.' :
             currentSimulatedPhase?.name === 'Vegetatif' ? '🥬 Pertumbuhan daun dan akar sangat cepat! Tanaman membutuhkan pasokan sinar matahari penuh (6-8 jam) dan nutrisi teratur (600-800 PPM, pH stabil di 5.8 - 6.2).' :
             currentSimulatedPhase?.name === 'Berbunga' ? '🌸 Kebutuhan hara meningkat terutama unsur Phospat (P) dan Kalium (K). Pastikan sirkulasi udara baik dan naikkan PPM nutrisi ke kisaran 1000-1200 PPM.' :
             currentSimulatedPhase?.name === 'Berbuah' ? '🍅 Buah mulai membesar! Kurangi kelembapan untuk mencegah jamur, pastikan asupan air stabil, dan pangkas daun tua di bagian bawah untuk memaksimalkan nutrisi ke buah.' :
             '✂️ Selamat, tanaman siap dipanen! Lakukan pemanenan di pagi hari sebelum matahari terlalu terik agar rasa daun/sayuran tetap manis, segar, renyah, dan tidak pahit.'}
          </Text>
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

      {/* Custom Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="warning" size={28} color="#E53935" />
              <Text style={[styles.modalHeaderTitle, { color: '#E53935' }]}>Hapus Tanaman ⚠️</Text>
            </View>
            <Text style={styles.modalDescription}>Apakah Anda yakin ingin menghapus "{plant.name}" dari daftar pantauan Anda? Tindakan ini tidak dapat dibatalkan.</Text>
            <View style={styles.confirmButtonsRow}>
              <TouchableOpacity 
                style={[styles.confirmBtn, styles.confirmCancelBtn]}
                onPress={() => setConfirmModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.confirmCancelBtnText}>Batal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmBtn, styles.confirmActionBtn]}
                onPress={() => {
                  deletePlant(plant.id);
                  setConfirmModalVisible(false);
                  router.back();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmActionBtnText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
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
  
  // Custom Confirmation Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EBF0EC',
    paddingBottom: 12,
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#587C71',
  },
  modalDescription: {
    fontSize: 14,
    color: '#334145',
    lineHeight: 22,
    marginBottom: 24,
  },
  confirmButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    width: '100%',
  },
  confirmBtn: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancelBtn: {
    backgroundColor: '#F0F5F2',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  confirmCancelBtnText: {
    color: '#8A9A92',
    fontSize: 16,
    fontWeight: '700',
  },
  confirmActionBtn: {
    backgroundColor: '#E53935',
  },
  confirmActionBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Premium Growth Simulator Styles
  simHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  simResetBtn: {
    backgroundColor: '#FFE3EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#FFB6C1',
  },
  simResetBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#E91E63',
  },
  simControlsWrapper: {
    backgroundColor: '#F3F8F5',
    borderRadius: 14,
    padding: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E2ECE7',
  },
  simControlsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#587C71',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  simControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  simStepBtn: {
    padding: 4,
  },
  simProgressBarWrapper: {
    flex: 1,
    marginHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CADCD0',
  },
  simProgressDayText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334145',
  },
  phaseItemInteractive: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBF0EC',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  phaseItemInteractiveActive: {
    borderColor: '#587C71',
    backgroundColor: '#F0F5F2',
  },
  simEduCard: {
    marginTop: 16,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 14,
  },
  simEduTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  simEduTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  simEduText: {
    fontSize: 11,
    color: '#92400E',
    lineHeight: 16,
    fontWeight: '500',
  },

  // Success Modal Styles
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  successModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  successIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#587C71',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#334145',
    marginBottom: 10,
  },
  successModalText: {
    fontSize: 14,
    color: '#8A9A92',
    textAlign: 'center',
    lineHeight: 20,
  },
});
