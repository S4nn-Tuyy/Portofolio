import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantContext';
import { PLANT_TYPES } from '../../constants/hydroponics';
import { useRouter } from 'expo-router';

export default function MonitorListScreen() {
  const { plants, completedReminders, deletePlant } = usePlants(); 
  const router = useRouter();
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<any>(null);

  const handleDeletePlant = (plant: any) => {
    setSelectedPlant(plant);
    setConfirmModalVisible(true);
  };

  if (!plants || plants.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Ionicons name="leaf-outline" size={64} color="#8A9A92" style={{ marginBottom: 16 }} />
        <Text style={styles.emptyText}>Belum ada tanaman yang dipantau.</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/plant/add')}>
          <Text style={styles.addBtnText}>Tambah Tanaman Baru</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const renderPlantCard = ({ item }: { item: any }) => {
    const plantType = PLANT_TYPES.find(p => p.id === item.typeId);
    
    const plantedDate = new Date(item.plantedDate);
    plantedDate.setHours(0,0,0,0);
    const today = new Date();
    today.setHours(0,0,0,0);
    const diffTime = today.getTime() - plantedDate.getTime();
    const diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const dateStr = `${plantedDate.getDate().toString().padStart(2, '0')}.${(plantedDate.getMonth() + 1).toString().padStart(2, '0')}.${plantedDate.getFullYear()}`;

    // Microgreen punya durasi berbeda per tanaman (lebih cepat dari hidroponik)
    const totalGrowthDays = item.methodId === 'microgreen'
      ? (plantType?.microgreenDays ?? 14)
      : (plantType?.growthDays ?? 30);
    const daysToHarvest = Math.max(0, totalGrowthDays - diffDays);

    const pastTasks = completedReminders
      .filter((id: string) => id.startsWith(`${item.id}_`))
      .map((id: string) => {
        const parts = id.split('_');
        const dateStr = parts.pop();
        parts.shift(); // remove plantId
        const taskName = parts.join('_');
        return { task: taskName, date: new Date(dateStr || '') };
      })
      .sort((a: any, b: any) => b.date.getTime() - a.date.getTime());

    const latestTask = pastTasks.length > 0 ? pastTasks[0].task : 'Belum ada perawatan';

    return (
      <TouchableOpacity 
        style={styles.plantCarouselCard}
        activeOpacity={0.9}
        onPress={() => router.push(`/plant/monitor-detail?plantId=${item.id}`)}
      >
        <View style={styles.cardHeaderRow}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={styles.plantCardTitle} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.plantCardSubtitle}>
              {diffDays === 0 ? 'mulai ditanam hari ini' : `mulai ditanam ${diffDays} hari lalu`} - {dateStr}
            </Text>
          </View>
          
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity 
              style={styles.aiCircleBtn}
              onPress={(e) => {
                e.stopPropagation();
                router.push(`/plant/condition?plantId=${item.id}`);
              }}
            >
              <Ionicons name="scan-outline" size={18} color="#587C71" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.aiCircleBtn, { backgroundColor: '#FCE8E8' }]}
              onPress={(e) => {
                e.stopPropagation();
                handleDeletePlant(item);
              }}
            >
              <Ionicons name="trash-outline" size={18} color="#D9534F" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tagsContainer}>
          <View style={styles.tag}>
            <Ionicons name={item.status === 'normal' ? "checkmark-circle-outline" : "warning-outline"} size={14} color="#E8EFE3" />
            <Text style={styles.tagText}>{item.status === 'normal' ? 'Kondisi Normal' : 'Perlu Perhatian'}</Text>
          </View>
          
          <View style={[styles.tag, daysToHarvest === 0 && { backgroundColor: 'rgba(255, 152, 0, 0.2)', borderColor: '#FF9800' }]}>
            <Ionicons name="time-outline" size={14} color={daysToHarvest === 0 ? "#FF9800" : "#E8EFE3"} />
            <Text style={[styles.tagText, daysToHarvest === 0 && { color: '#FF9800', fontWeight: 'bold' }]}>
              {daysToHarvest === 0 ? 'Siap Panen!' : `Panen ${daysToHarvest} hari lagi`}
            </Text>
          </View>
          
          <View style={styles.tag}>
            <Ionicons name="water-outline" size={14} color="#E8EFE3" />
            <Text style={styles.tagText} numberOfLines={1}>Terakhir: {latestTask}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <SafeAreaView style={styles.container}>
      {/* Decorative Background Shapes */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />

      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={styles.titleIconWrapper}>
            <Ionicons name="scan-circle" size={28} color="#587C71" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.mainTitle}>Pantau Tanaman</Text>
            <Text style={styles.subtitle}>Pilih tanaman untuk melihat detailnya</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={plants}
        keyExtractor={(item) => item.id}
        renderItem={renderPlantCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>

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
          <Text style={styles.modalDescription}>Apakah Anda yakin ingin menghapus "{selectedPlant?.name}" dari daftar pantauan Anda? Tindakan ini tidak dapat dibatalkan.</Text>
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
                if (selectedPlant) {
                  deletePlant(selectedPlant.id);
                }
                setConfirmModalVisible(false);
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
  container: { flex: 1, backgroundColor: '#F4F7F5' },
  decorCircle1: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#E8EFE3',
    top: -80,
    right: -60,
    zIndex: 0,
    opacity: 0.8,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#DCE3D4',
    top: 60,
    right: -90,
    zIndex: 0,
    opacity: 0.8,
  },
  emptyText: { fontSize: 16, color: '#8A9A92', marginBottom: 24 },
  addBtn: { backgroundColor: '#587C71', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, zIndex: 1 },
  addBtnText: { color: '#FFFFFF', fontWeight: '700' },
  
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
  
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  
  plantCarouselCard: {
    backgroundColor: '#587C71',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  plantCardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  plantCardSubtitle: {
    fontSize: 12,
    color: '#E8EFE3',
    opacity: 0.8,
  },
  aiCircleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F7FAF8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tagText: {
    fontSize: 12,
    color: '#E8EFE3',
    marginLeft: 6,
    fontWeight: '500',
  },
  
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
});

