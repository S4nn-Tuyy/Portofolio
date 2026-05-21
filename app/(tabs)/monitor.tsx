import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantContext';
import { PLANT_TYPES, HYDROPONIC_METHODS, PlantType } from '../../constants/hydroponics';
import { useRouter } from 'expo-router';

export default function MonitorScreen() {
  const { plants } = usePlants();
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Reset checked tasks when switching plants
    setCheckedTasks({});
  }, [activeIndex]);

  if (!plants || plants.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Ionicons name="leaf-outline" size={64} color="#8A9A92" style={{ marginBottom: 16 }} />
        <Text style={styles.emptyText}>Belum ada tanaman yang dipantau.</Text>
        <TouchableOpacity 
          style={styles.addBtn}
          onPress={() => router.push('/(tabs)/plants')}
        >
          <Text style={styles.addBtnText}>Tambah Tanaman Baru</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Ensure index is within bounds
  const currentPlant = plants[activeIndex] || plants[0];
  const plantType = PLANT_TYPES.find(p => p.id === currentPlant.typeId);
  const method = HYDROPONIC_METHODS.find(m => m.id === currentPlant.methodId);

  // Calculate days elapsed
  const plantedDate = new Date(currentPlant.plantedDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - plantedDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Calculate Growth Progress %
  const totalGrowthDays = plantType?.growthDays || 30;
  const growthPercentage = Math.min(Math.round((diffDays / totalGrowthDays) * 100), 100);

  // Find Current Phase
  let currentPhase = 'Unknown';
  if (plantType && plantType.phases) {
    const phase = plantType.phases.find(p => diffDays >= p.startDay && diffDays <= p.endDay);
    if (phase) currentPhase = phase.name;
    else if (diffDays > totalGrowthDays) currentPhase = 'Panen';
  }

  const handlePrev = () => {
    if (activeIndex > 0) setActiveIndex(activeIndex - 1);
  };

  const handleNext = () => {
    if (activeIndex < plants.length - 1) setActiveIndex(activeIndex + 1);
  };

  const toggleTask = (taskName: string) => {
    setCheckedTasks(prev => ({
      ...prev,
      [taskName]: !prev[taskName]
    }));
  };

  const handleInfoClick = (task: any) => {
    setSelectedTask(task);
  };

  // Generate week days (Dummy logic to match UI)
  const weekDays = [
    { day: 'Sen', date: '11', active: false },
    { day: 'Sel', date: '12', active: false },
    { day: 'Rab', date: '13', active: true },
    { day: 'Kam', date: '14', active: false },
    { day: 'Jum', date: '15', active: false },
    { day: 'Sab', date: '16', active: false },
    { day: 'Min', date: '17', active: false },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePrev} disabled={activeIndex === 0} style={styles.headerIconBtn}>
          <Ionicons name="chevron-back" size={24} color={activeIndex === 0 ? "#C4C4C4" : "#334145"} />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>{currentPlant.name || plantType?.name}</Text>
        
        <View style={styles.headerRight}>
          {/* Hapus ikon document di sini */}
          <TouchableOpacity onPress={handleNext} disabled={activeIndex === plants.length - 1} style={styles.headerIconBtn}>
            <Ionicons name="chevron-forward" size={24} color={activeIndex === plants.length - 1 ? "#C4C4C4" : "#334145"} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Calendar Row */}
        <View style={styles.calendarRow}>
          {weekDays.map((wd, i) => (
            <View key={i} style={[styles.calendarItem, wd.active && styles.calendarItemActive]}>
              <Text style={[styles.calendarDay, wd.active && styles.calendarTextActive]}>{wd.day}</Text>
              <Text style={[styles.calendarDate, wd.active && styles.calendarTextActive]}>{wd.date}</Text>
            </View>
          ))}
        </View>

        {/* Day Status Pill */}
        <View style={styles.dayStatusPill}>
          <Text style={styles.dayStatusText}>Hari {diffDays}</Text>
        </View>

        {/* Grid Stats */}
        <View style={styles.gridContainer}>
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>Pertumbuhan</Text>
            <Text style={styles.gridValue}>{growthPercentage}%</Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>Mulai tanam</Text>
            <Text style={styles.gridValue}>
              {plantedDate.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })}
            </Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>Metode</Text>
            <Text style={styles.gridValue}>{method?.name || 'Microgreens'}</Text>
          </View>
          <View style={styles.gridCard}>
            <Text style={styles.gridLabel}>Tahap</Text>
            <Text style={styles.gridValue}>{currentPhase}</Text>
          </View>
        </View>

        {/* Kondisi Full Width */}
        <View style={styles.fullCard}>
          <Text style={styles.gridLabel}>Kondisi tanaman</Text>
          <Text style={styles.gridValue}>Normal</Text>
        </View>

        {/* Perawatan Hari Ini */}
        <Text style={styles.sectionTitle}>Perawatan Hari Ini</Text>
        
        <View style={styles.tasksRow}>
          {plantType?.careSchedule?.slice(0, 4).map((task, i) => {
            const isChecked = checkedTasks[task.task];
            return (
              <TouchableOpacity 
                key={i} 
                style={[styles.taskCard, isChecked && styles.taskCardActive]}
                onPress={() => toggleTask(task.task)}
                activeOpacity={0.7}
              >
                <TouchableOpacity 
                  style={styles.taskInfoBtn} 
                  onPress={() => handleInfoClick(task)}
                >
                  <Ionicons name="information-circle-outline" size={16} color={isChecked ? "#FFFFFF" : "#8A9A92"} />
                </TouchableOpacity>
                <Text style={[styles.taskLabel, isChecked && styles.taskTextActive]}>
                  {task.task.split(' ')[1] || task.task}
                </Text>
                {isChecked ? (
                  <View style={styles.nextScheduleBadge}>
                    <Ionicons name="time-outline" size={10} color="#FFFFFF" />
                    <Text style={styles.nextScheduleText}>{task.intervalDays} hr lagi</Text>
                  </View>
                ) : (
                  <View style={styles.radioCircle} />
                )}
              </TouchableOpacity>
            )
          })}
        </View>

        <TouchableOpacity 
          style={styles.aiButton} 
          onPress={() => router.push(`/plant/condition?plantId=${currentPlant.id}`)}
          activeOpacity={0.8}
        >
          <Ionicons name="scan-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.aiButtonText}>Analisis Kondisi AI</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Info Modal */}
      <Modal visible={!!selectedTask} transparent={true} animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setSelectedTask(null)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
               <TouchableOpacity onPress={() => setSelectedTask(null)} style={{ padding: 4 }}>
                 <Ionicons name="close" size={24} color="#334145" />
               </TouchableOpacity>
            </View>
            <View style={styles.modalPill}>
              <Text style={styles.modalPillText}>{selectedTask?.task}</Text>
            </View>
            <Text style={styles.modalDesc}>
              Berikan perhatian khusus untuk memastikan pertumbuhan yang optimal.
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletItem}>• Interval: Setiap {selectedTask?.intervalDays} hari</Text>
              <Text style={styles.bulletItem}>• Gunakan peralatan yang bersih</Text>
              <Text style={styles.bulletItem}>• Lakukan di pagi atau sore hari</Text>
              <Text style={styles.bulletItem}>• Periksa kembali keesokan harinya</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  emptyText: {
    fontSize: 16,
    color: '#8A9A92',
    marginBottom: 24,
  },
  addBtn: {
    backgroundColor: '#86B5C9',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerIconBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1D1E',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  calendarItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 42,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBF0EC',
  },
  calendarItemActive: {
    backgroundColor: '#9FB8C6',
    borderColor: '#9FB8C6',
  },
  calendarDay: {
    fontSize: 12,
    color: '#8A9A92',
    marginBottom: 4,
  },
  calendarDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334145',
  },
  calendarTextActive: {
    color: '#FFFFFF',
  },
  dayStatusPill: {
    backgroundColor: '#9FB8C6',
    borderRadius: 16,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 24,
  },
  dayStatusText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EBF0EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#EBF0EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLabel: {
    fontSize: 12,
    color: '#86B5C9',
    marginBottom: 4,
    fontWeight: '500',
  },
  gridValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1D1E',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334145',
    marginBottom: 16,
  },
  tasksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  taskCard: {
    width: 70,
    height: 90,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EBF0EC',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  taskCardActive: {
    backgroundColor: '#9FB8C6',
    borderColor: '#9FB8C6',
  },
  taskInfoBtn: {
    alignSelf: 'flex-end',
    marginRight: 4,
  },
  taskLabel: {
    fontSize: 12,
    color: '#334145',
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 8,
    textAlign: 'center',
  },
  taskTextActive: {
    color: '#FFFFFF',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#8A9A92',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextScheduleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  nextScheduleText: {
    fontSize: 9,
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 2,
  },
  aiButton: {
    backgroundColor: '#9FB8C6',
    flexDirection: 'row',
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  aiButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    width: '85%',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalPill: {
    backgroundColor: '#9FB8C6',
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  modalPillText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalDesc: {
    fontSize: 14,
    color: '#334145',
    marginBottom: 16,
    lineHeight: 20,
  },
  bulletList: {
    marginLeft: 8,
  },
  bulletItem: {
    fontSize: 12,
    color: '#334145',
    marginBottom: 8,
    lineHeight: 18,
  }
});
