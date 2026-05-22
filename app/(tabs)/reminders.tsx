import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlants } from '../../context/PlantContext';
import { COLORS, PLANT_TYPES } from '../../constants/hydroponics';
import { generateReminders } from '../../utils/plantHelpers';
import ReminderItem from '../../components/ReminderItem';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function RemindersScreen() {
  const { plants, completedReminders, toggleReminder } = usePlants();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<'semua' | 'terlambat' | 'hari_ini' | 'mendatang' | 'selesai'>('semua');
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalExplanation, setModalExplanation] = useState('');

  const handleShowInfo = (taskName: string) => {
    let explanation = '';
    if (taskName.includes('Gejala Menguning') || taskName.includes('Koreksi Nutrisi')) {
      explanation = 'Segera ukur nilai pH air penampung dan sesuaikan ke 5.5 - 6.5. Tambahkan konsentrasi nutrisi AB Mix khusus sayuran daun secara bertahap untuk membantu mengembalikan zat hijau daun (klorofil) yang menguning.';
    } else if (taskName.includes('Fungisida') || taskName.includes('Potong Daun')) {
      explanation = 'Gunting segera daun yang memiliki bercak coklat/hitam dengan gunting steril agar infeksi jamur tidak menular ke daun sehat lainnya. Semprotkan fungisida organik ringan pada sore hari secara merata.';
    } else if (taskName.includes('Gejala Layu') || taskName.includes('Suhu Wadah')) {
      explanation = 'Tanaman layu biasanya disebabkan oleh suhu larutan nutrisi terlalu panas (di atas 28°C) atau kekurangan pasokan oksigen terlarut. Pindahkan wadah ke tempat teduh dan tambahkan aerator gelembung udara.';
    } else if (taskName.includes('Pestisida') || taskName.includes('Basmi Hama')) {
      explanation = 'Periksa bagian bawah daun secara merata. Bersihkan hama secara manual dan semprotkan pestisida nabati buatan sendiri (campuran air ekstrak bawang putih atau sabun cuci piring sangat tipis) di pagi hari.';
    } else if (taskName.includes('Cuci Akar') || taskName.includes('Ganti Air Penampung')) {
      explanation = 'Akar berlendir coklat menandakan pembusukan (root rot). Potong akar yang busuk, bilas akar sehat dengan air bersih, cuci wadah penampung dengan sabun hingga steril, lalu isi kembali dengan larutan nutrisi baru yang steril.';
    } else {
      switch(taskName) {
        case 'Cek nutrisi': explanation = 'Pastikan air di dalam wadah tidak habis. Jika air kurang, segera tambahkan air biasa atau campuran nutrisi AB Mix sesuai takaran agar tanaman tidak kering.'; break;
        case 'Ganti air': explanation = 'Kuras wadah secara total dan ganti dengan air nutrisi yang baru. Ini penting agar tanaman terhindar dari lumut berlebih atau sarang nyamuk.'; break;
        case 'Cek pH': explanation = 'Gunakan pH meter atau kertas lakmus untuk mengukur tingkat keasaman air. pH yang ideal agar tanaman bisa menyerap nutrisi adalah 5.5 - 6.5.'; break;
        case 'Cek kondisi daun': explanation = 'Periksa apakah ada daun yang menguning, berlubang, atau ada kutu bersembunyi di balik daun.'; break;
        case 'Pangkas tunas': explanation = 'Potong tunas-tunas kecil yang tumbuh di sela-sela batang utama (tunas air) agar nutrisi fokus membesarkan daun atau buah utama.'; break;
        default: explanation = 'Lakukan perawatan rutin sesuai jadwal agar tanaman tumbuh optimal.';
      }
    }
    
    setModalTitle(taskName);
    setModalExplanation(explanation);
    setInfoModalVisible(true);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Compile all reminders with enhanced state
  const allReminders = plants.length > 0 
    ? plants.flatMap(plant => {
        const plantType = PLANT_TYPES.find(p => p.id === plant.typeId);
        return generateReminders(plant).map(r => {
          const dueDate = new Date(r.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          const isToday = dueDate.getTime() === today.getTime();
          const isOverdue = dueDate < today;
          const isCompleted = completedReminders.includes(r.id);

          return {
            ...r,
            plantIcon: plantType?.icon || '🌿',
            isToday,
            isOverdue,
            isCompleted
          };
        });
      })
    : [];

  // Calculate counts for badges
  const overdueCount = allReminders.filter(r => r.isOverdue && !r.isCompleted).length;
  const todayCount = allReminders.filter(r => r.isToday && !r.isCompleted).length;
  const upcomingCount = allReminders.filter(r => !r.isToday && !r.isOverdue && !r.isCompleted).length;
  const completedCount = allReminders.filter(r => r.isCompleted).length;

  // Filter reminders based on active filter pill
  const filteredReminders = allReminders.filter(r => {
    if (activeFilter === 'semua') return true;
    if (activeFilter === 'terlambat') return r.isOverdue && !r.isCompleted;
    if (activeFilter === 'hari_ini') return r.isToday && !r.isCompleted;
    if (activeFilter === 'mendatang') return !r.isToday && !r.isOverdue && !r.isCompleted;
    if (activeFilter === 'selesai') return r.isCompleted;
    return true;
  });

  // Group filtered reminders by plant
  const groupedReminders = filteredReminders.reduce((acc, r) => {
    if (!acc[r.plantId]) {
      acc[r.plantId] = {
        plantName: r.plantName,
        plantIcon: r.plantIcon,
        reminders: []
      };
    }
    acc[r.plantId].reminders.push(r);
    return acc;
  }, {} as Record<string, { plantName: string; plantIcon: string; reminders: typeof filteredReminders }>);

  return (
    <SafeAreaView style={styles.container}>
      {/* Decorative Background Shapes */}
      <View style={styles.decorCircle1} pointerEvents="none" />
      <View style={styles.decorCircle2} pointerEvents="none" />

      {/* Premium Integrated Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={styles.titleIconWrapper}>
            <Ionicons name="notifications-outline" size={24} color="#587C71" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.mainTitle}>Pengingat Perawatan</Text>
            <Text style={styles.subtitle}>Jaga tanamanmu tetap sehat dan segar</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      
      {plants.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="notifications-off-outline" size={24} color="#728B78" />
            </View>
            <Text style={styles.emptyTitle}>Belum ada pengingat</Text>
            <Text style={styles.emptySubtitle}>Tambahkan tanaman terlebih dahulu untuk mengaktifkan pengingat otomatis</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => router.push('/plant/add')}>
              <Text style={styles.emptyButtonText}>+ Tambah Tanaman</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          {/* 📊 Premium Stats Row */}
          <View style={styles.statsRow}>
            <TouchableOpacity 
              style={[styles.statCard, { borderLeftColor: '#F44336' }]} 
              onPress={() => setActiveFilter('terlambat')}
              activeOpacity={0.8}
            >
              <Text style={[styles.statValue, { color: '#F44336' }]}>{overdueCount}</Text>
              <Text style={styles.statLabel}>Terlambat</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.statCard, { borderLeftColor: '#4CAF50' }]} 
              onPress={() => setActiveFilter('hari_ini')}
              activeOpacity={0.8}
            >
              <Text style={[styles.statValue, { color: '#4CAF50' }]}>{todayCount}</Text>
              <Text style={styles.statLabel}>Hari Ini</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.statCard, { borderLeftColor: '#FF9800' }]} 
              onPress={() => setActiveFilter('mendatang')}
              activeOpacity={0.8}
            >
              <Text style={[styles.statValue, { color: '#FF9800' }]}>{upcomingCount}</Text>
              <Text style={styles.statLabel}>Mendatang</Text>
            </TouchableOpacity>
          </View>

          {/* 💊 Horizontal Scrollable Filter Pills */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.filterPillsScroll}
            contentContainerStyle={styles.filterPillsContainer}
          >
            <TouchableOpacity 
              style={[styles.filterPill, activeFilter === 'semua' && styles.filterPillActive]}
              onPress={() => setActiveFilter('semua')}
            >
              <Text style={[styles.filterPillText, activeFilter === 'semua' && styles.filterPillTextActive]}>Semua</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.filterPill, activeFilter === 'terlambat' && styles.filterPillActiveOverdue]}
              onPress={() => setActiveFilter('terlambat')}
            >
              <Text style={[styles.filterPillText, activeFilter === 'terlambat' && styles.filterPillTextActiveOverdue]}>🔴 Terlambat ({overdueCount})</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.filterPill, activeFilter === 'hari_ini' && styles.filterPillActiveToday]}
              onPress={() => setActiveFilter('hari_ini')}
            >
              <Text style={[styles.filterPillText, activeFilter === 'hari_ini' && styles.filterPillTextActiveToday]}>🟢 Hari Ini ({todayCount})</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.filterPill, activeFilter === 'mendatang' && styles.filterPillActiveUpcoming]}
              onPress={() => setActiveFilter('mendatang')}
            >
              <Text style={[styles.filterPillText, activeFilter === 'mendatang' && styles.filterPillTextActiveUpcoming]}>📅 Mendatang</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.filterPill, activeFilter === 'selesai' && styles.filterPillActiveCompleted]}
              onPress={() => setActiveFilter('selesai')}
            >
              <Text style={[styles.filterPillText, activeFilter === 'selesai' && styles.filterPillTextActiveCompleted]}>✅ Selesai ({completedCount})</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* 🌿 List grouped plant sections */}
          {Object.keys(groupedReminders).map(plantId => {
            const group = groupedReminders[plantId];
            return (
              <View key={plantId} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{group.plantIcon} {group.plantName}</Text>
                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>{group.reminders.length}</Text>
                  </View>
                </View>
                {group.reminders.map(r => (
                  <ReminderItem 
                    key={r.id} 
                    reminder={r} 
                    completed={completedReminders.includes(r.id)} 
                    onToggle={() => toggleReminder(r.id)} 
                    onShowInfo={() => handleShowInfo(r.task)}
                  />
                ))}
              </View>
            );
          })}

          {/* Empty Search/Filter State */}
          {Object.keys(groupedReminders).length === 0 && (
            <View style={styles.emptyFilterContainer}>
              <Ionicons name="calendar-outline" size={48} color="#8A9A92" style={{ marginBottom: 12 }} />
              <Text style={styles.emptyFilterTitle}>Tidak ada pengingat</Text>
              <Text style={styles.emptyFilterSubtitle}>Semua beres! Tidak ada tugas di kategori ini.</Text>
            </View>
          )}
        </>
      )}

      <View style={{ height: 100 }} />
      </ScrollView>

      <Modal
        animationType="fade"
        transparent={true}
        visible={infoModalVisible}
        onRequestClose={() => setInfoModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="information-circle" size={28} color="#587C71" />
              <Text style={styles.modalHeaderTitle}>Panduan Perawatan</Text>
            </View>
            <Text style={styles.modalTaskTitle}>{modalTitle}</Text>
            <Text style={styles.modalDescription}>{modalExplanation}</Text>
            <TouchableOpacity 
              style={styles.modalCloseBtn}
              onPress={() => setInfoModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.modalCloseBtnText}>Mengerti</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F5' },
  decorCircle1: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#E8EFE3',
    top: -80,
    left: -60,
    zIndex: 0,
    opacity: 0.8,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#DCE3D4',
    top: 180,
    right: -70,
    zIndex: 0,
    opacity: 0.8,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
    zIndex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  titleIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#E8EFE3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1D1E',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#8A9A92',
  },
  content: { paddingHorizontal: 24, paddingTop: 16, zIndex: 1 },
  
  // Empty State Styles
  emptyContainer: {
    marginTop: 20,
    width: '100%',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 8,
  },
  emptyIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#728B78',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1D1E',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#8A9A92',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  emptyButton: {
    backgroundColor: '#587C71',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 20,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  // Stats Card Layout
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderLeftWidth: 4,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: '#8A9A92',
    fontWeight: '600',
  },

  // Pills Selection
  filterPillsScroll: {
    marginBottom: 20,
  },
  filterPillsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  filterPillActive: {
    backgroundColor: '#587C71',
    borderColor: '#587C71',
  },
  filterPillActiveOverdue: {
    backgroundColor: '#FCE8E8',
    borderColor: '#F44336',
  },
  filterPillActiveToday: {
    backgroundColor: '#E8F2EF',
    borderColor: '#4CAF50',
  },
  filterPillActiveUpcoming: {
    backgroundColor: '#FFF9E6',
    borderColor: '#FF9800',
  },
  filterPillActiveCompleted: {
    backgroundColor: '#EBF0EC',
    borderColor: '#8A9A92',
  },
  filterPillText: {
    fontSize: 12,
    color: '#8A9A92',
    fontWeight: '600',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  filterPillTextActiveOverdue: {
    color: '#F44336',
  },
  filterPillTextActiveToday: {
    color: '#4CAF50',
  },
  filterPillTextActiveUpcoming: {
    color: '#FF9800',
  },
  filterPillTextActiveCompleted: {
    color: '#334145',
  },

  // List Layout with Light Sage style
  section: { 
    marginBottom: 20, 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    padding: 16, 
    borderWidth: 1.5, 
    borderColor: '#CADCD0',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 16, 
    paddingBottom: 12, 
    borderBottomWidth: 1, 
    borderBottomColor: '#CADCD0' 
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginRight: 8, flex: 1 },
  countBadge: { backgroundColor: '#E8EFE3', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  countText: { fontSize: 12, fontWeight: '700', color: '#587C71' },

  // Empty Filter Selection
  emptyFilterContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyFilterTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334145',
    marginBottom: 4,
  },
  emptyFilterSubtitle: {
    fontSize: 13,
    color: '#8A9A92',
    textAlign: 'center',
  },
  
  // Custom Premium Modal Styles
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
  modalTaskTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1D1E',
    marginBottom: 12,
    lineHeight: 24,
  },
  modalDescription: {
    fontSize: 14,
    color: '#334145',
    lineHeight: 22,
    marginBottom: 24,
  },
  modalCloseBtn: {
    backgroundColor: '#587C71',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
  },
  modalCloseBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
