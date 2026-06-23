import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Easing, Dimensions, Image, Alert, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantContext';
import { generateReminders } from '../../utils/plantHelpers';
import { PLANT_TYPES, HYDROPONIC_METHODS } from '../../constants/hydroponics';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';

// ── Progress Ring: Segmented (60 rounded segments, no clipping issues) ─────────
function ProgressRing({ progress, color, size = 220, thickness = 18 }: {
  progress: number;
  color: string;
  size?: number;
  thickness?: number;
}) {
  const p = Math.max(0, Math.min(100, progress));
  const halfSize = size / 2;
  const degrees = (p / 100) * 360;

  const SEGMENTS = 60;
  const segDeg = 360 / SEGMENTS;
  const capRadius = halfSize - thickness / 2;
  const segW = 7;   // lebar tiap segmen (px)
  const segH = thickness; // tinggi tiap segmen = ketebalan ring

  return (
    <View style={{ width: size, height: size }}>
      {Array.from({ length: SEGMENTS }, (_, i) => {
        const angleDeg = i * segDeg - 90; // mulai dari atas (12 o'clock)
        const angleRad = angleDeg * (Math.PI / 180);
        const cx = halfSize + capRadius * Math.cos(angleRad);
        const cy = halfSize + capRadius * Math.sin(angleRad);
        const isActive = i * segDeg < degrees;

        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: segW,
              height: segH,
              borderRadius: segW / 2,
              backgroundColor: isActive ? color : '#E1EBE5',
              left: cx - segW / 2,
              top: cy - segH / 2,
              transform: [{ rotate: `${angleDeg + 90}deg` }],
            }}
          />
        );
      })}
    </View>
  );
}


const { width } = Dimensions.get('window');

export default function MonitorDetailScreen() {
  const { plants, deleteCondition, completedReminders, toggleReminder } = usePlants();
  const router = useRouter();
  const { plantId } = useLocalSearchParams();
  
  const [activeTab, setActiveTab] = useState<'perawatan' | 'galeri'>('perawatan');
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalExplanation, setModalExplanation] = useState('');
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');
  const [onConfirmAction, setOnConfirmAction] = useState<() => void>(() => () => {});
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const currentPlant = plants.find(p => p.id === plantId);
  const isHarvested = currentPlant?.status === 'harvested';

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        })
      ])
    ).start();
  }, []);

  if (!currentPlant) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.emptyText}>Tanaman tidak ditemukan.</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.back()}>
          <Text style={styles.addBtnText}>Kembali</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const plantType = PLANT_TYPES.find(p => p.id === currentPlant.typeId);
  const method = HYDROPONIC_METHODS.find(m => m.id === currentPlant.methodId);

  const plantedDate = new Date(currentPlant.plantedDate);
  
  // Safe midnight normalized actual age
  const today = new Date();
  const t1 = new Date(plantedDate.getFullYear(), plantedDate.getMonth(), plantedDate.getDate()).getTime();
  const t2 = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const diffDays = Math.max(0, Math.floor((t2 - t1) / (1000 * 60 * 60 * 24)));
  
  // Microgreen punya durasi berbeda per tanaman (lebih cepat dari hidroponik)
  const totalGrowthDays = currentPlant.methodId === 'microgreen'
    ? (plantType?.microgreenDays ?? 14)
    : (plantType?.growthDays ?? 30);

  // Growth Simulator State
  const [simulatedAge, setSimulatedAge] = useState(diffDays);
  const [isSimulated, setIsSimulated] = useState(false);

  // Dynamic calculations based on simulatedAge
  let currentPhase = 'Tahap Awal';
  let currentPhaseColor = '#587C71';
  if (plantType && plantType.phases) {
    const phase = plantType.phases.find(p => simulatedAge >= p.startDay && simulatedAge <= p.endDay);
    if (phase) {
      currentPhase = phase.name;
      currentPhaseColor = phase.color || '#587C71';
    } else if (simulatedAge > totalGrowthDays) {
      currentPhase = 'Panen';
      currentPhaseColor = '#FF9800';
    }
  }

  const simulatedProgress = Math.min(100, Math.floor((simulatedAge / totalGrowthDays) * 100));

  let phaseIcon = '🌱';
  const phaseLower = currentPhase.toLowerCase();
  if (phaseLower.includes('semai') || phaseLower.includes('awal')) phaseIcon = '🌱';
  else if (phaseLower.includes('vegetatif') || phaseLower.includes('pertumbuhan')) phaseIcon = '🌿';
  else if (phaseLower.includes('bunga')) phaseIcon = '🌸';
  else if (phaseLower.includes('buah') || phaseLower.includes('panen')) phaseIcon = plantType?.icon || '🍅';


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

  const handleDeleteHistory = (conditionId: string) => {
    if (!currentPlant) return;
    setConfirmTitle('Hapus Riwayat ⚠️');
    setConfirmMessage('Apakah Anda yakin ingin menghapus riwayat analisis kondisi ini?');
    setOnConfirmAction(() => () => {
      deleteCondition(currentPlant.id, conditionId);
    });
    setConfirmModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Dynamic Aesthetic Layered Background Shapes */}
      <View style={styles.decorCircle1} pointerEvents="none" />
      <View style={styles.decorCircle2} pointerEvents="none" />
      
      {/* Header Info with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1A1D1E" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{currentPlant.name || plantType?.name}</Text>
          <Text style={styles.headerSubtitle}>({method?.name || 'Metode'})</Text>
        </View>
        
        <View style={{ width: 44 }} /> {/* Spacer for centering */}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Info Pills */}
        <View style={styles.pillsRow}>
          <View style={styles.infoPill}>
            <Text style={styles.pillLabel}>Mulai Tanam</Text>
            <Text style={styles.pillValue}>{plantedDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
          </View>
          <View style={[styles.infoPill, isSimulated && styles.infoPillSimulated]}>
            <Text style={[styles.pillLabel, isSimulated && { color: '#E91E63' }]}>Usia {isSimulated ? '🔮' : ''}</Text>
            <Text style={[styles.pillValue, isSimulated && { color: '#E91E63', fontWeight: '700' }]}>
              {isHarvested ? 'Sudah Panen' : isSimulated ? `Hari ke-${simulatedAge}` : `Hari ke-${diffDays}`}
            </Text>
          </View>
          <View style={styles.infoPill}>
            <Text style={styles.pillLabel}>Tahap</Text>
            <Text style={styles.pillValue}>{isHarvested ? 'Selesai' : currentPhase}</Text>
          </View>
        </View>

        {/* Circular Progress — Real percentage ring */}
        <View style={styles.circleContainer}>
          <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
            <ProgressRing
              progress={isHarvested ? 100 : simulatedProgress}
              color={currentPhaseColor}
              size={220}
              thickness={20}
            />
            {/* Center content overlay */}
            <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
              <Animated.Text style={[styles.phaseIcon, { transform: [{ scale: pulseAnim }] }]}>
                {phaseIcon}
              </Animated.Text>
              <View style={[styles.circleProgressBadge, { backgroundColor: currentPhaseColor }]}>
                <Text style={styles.circleProgressBadgeText}>
                  {isHarvested ? '100' : simulatedProgress}%
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Interactive Growth Simulator Panel */}
        <View style={styles.simPanelCard}>
          <View style={styles.simPanelHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="color-wand-outline" size={18} color="#587C71" />
              <Text style={styles.simPanelTitle}>Simulator Pertumbuhan</Text>
            </View>
            {isSimulated && (
              <TouchableOpacity 
                style={styles.simResetBtn} 
                onPress={() => {
                  setSimulatedAge(diffDays);
                  setIsSimulated(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.simResetBtnText}>Reset Asli ↩️</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.simPanelControls}>
            <TouchableOpacity 
              style={styles.simPanelBtn} 
              onPress={() => {
                setSimulatedAge(prev => Math.max(0, prev - 1));
                setIsSimulated(true);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="remove-circle" size={32} color="#587C71" />
            </TouchableOpacity>
            
            <View style={styles.simPanelDayDisplay}>
              <Text style={styles.simPanelDayText}>Hari ke-{simulatedAge}</Text>
              <Text style={styles.simPanelSubText}>Fase {currentPhase}</Text>
            </View>

            <TouchableOpacity 
              style={styles.simPanelBtn} 
              onPress={() => {
                setSimulatedAge(prev => Math.min(totalGrowthDays, prev + 1));
                setIsSimulated(true);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="add-circle" size={32} color="#587C71" />
            </TouchableOpacity>
          </View>

          {/* Interactive Phase Timeline */}
          <View style={styles.simTimeline}>
            {plantType?.phases.map((p, i) => {
              const isActivePhase = simulatedAge >= p.startDay && simulatedAge <= p.endDay;
              const isPhaseDone = simulatedAge > p.endDay;
              return (
                <TouchableOpacity 
                  key={i} 
                  style={[styles.simTimelineItem, isActivePhase && styles.simTimelineItemActive]}
                  onPress={() => {
                    setSimulatedAge(p.startDay);
                    setIsSimulated(true);
                  }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.simTimelineDot, { backgroundColor: isActivePhase || isPhaseDone ? p.color : '#CADCD0' }]} />
                  <Text style={[styles.simTimelineText, isActivePhase && styles.simTimelineTextActive]}>{p.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Dynamic Phase Instruction Block */}
          <View style={styles.simTipsCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 4 }}>
              <Ionicons name="bulb" size={14} color="#B45309" />
              <Text style={styles.simTipsTitle}>Panduan Perawatan Fase {currentPhase}:</Text>
            </View>
            <Text style={styles.simTipsText}>
              {currentPhase === 'Semai' ? '🌱 Benih memerlukan kelembapan tinggi dan wadah gelap/cahaya tidak langsung. Jaga agar media tanam tetap lembap tetapi jangan becek. PPM air nutrisi berkisar antara 300-400 PPM.' :
               currentPhase === 'Vegetatif' ? '🥬 Pertumbuhan daun dan akar sangat cepat! Tanaman membutuhkan pasokan sinar matahari penuh (6-8 jam) dan nutrisi teratur (600-800 PPM, pH stabil di 5.8 - 6.2).' :
               currentPhase === 'Berbunga' ? '🌸 Kebutuhan hara meningkat terutama unsur Phospat (P) dan Kalium (K). Pastikan sirkulasi udara baik dan naikkan PPM nutrisi ke kisaran 1000-1200 PPM.' :
               currentPhase === 'Berbuah' ? '🍅 Buah mulai membesar! Kurangi kelembapan untuk mencegah jamur, pastikan asupan air stabil, dan pangkas daun tua di bagian bawah untuk memaksimalkan nutrisi ke buah.' :
               '✂️ Selamat, tanaman siap dipanen! Lakukan pemanenan di pagi hari sebelum matahari terlalu terik agar rasa daun/sayuran tetap manis, segar, renyah, dan tidak pahit.'}
            </Text>
          </View>
        </View>

        {/* TABS */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'perawatan' && styles.tabButtonActive]}
            onPress={() => setActiveTab('perawatan')}
          >
            <Text style={[styles.tabText, activeTab === 'perawatan' && styles.tabTextActive]}>Perawatan</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'galeri' && styles.tabButtonActive]}
            onPress={() => setActiveTab('galeri')}
          >
            <Text style={[styles.tabText, activeTab === 'galeri' && styles.tabTextActive]}>Galeri</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'perawatan' ? (
          <View>
            {/* If ready to harvest and not yet harvested, show big Harvest button */}
            {!isHarvested && diffDays >= totalGrowthDays && (
              <TouchableOpacity 
                style={styles.harvestBtn} 
                onPress={() => router.push(`/plant/harvest?plantId=${currentPlant.id}`)}
              >
                <Text style={styles.harvestBtnText}>🎉 Panen Sekarang!</Text>
                <Text style={styles.harvestBtnSub}>Waktunya memetik hasil kerjamu</Text>
              </TouchableOpacity>
            )}

            {!isHarvested && diffDays < totalGrowthDays && (
              <>
                <Text style={styles.sectionTitle}>Perawatan Hari Ini</Text>
                
                <View style={styles.tasksContainer}>
                  {(() => {
                    const allReminders = generateReminders(currentPlant);
                    const todayReminders = allReminders.filter(r => {
                      const due = new Date(r.dueDate);
                      due.setHours(0,0,0,0);
                      const t = new Date();
                      t.setHours(0,0,0,0);
                      return due.getTime() <= t.getTime();
                    });

                    if (todayReminders.length === 0) {
                      return (
                        <View style={styles.emptyTaskContainer}>
                          <Text style={styles.emptyTaskText}>✅ Tidak ada perawatan wajib hari ini</Text>
                        </View>
                      );
                    }

                    return todayReminders.slice(0, 4).map((reminder, i) => {
                      const isChecked = completedReminders.includes(reminder.id);
                      return (
                        <View 
                          key={i} 
                          style={[styles.capsuleTask, isChecked && styles.capsuleTaskActive]}
                        >
                          <TouchableOpacity 
                            style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 6, paddingVertical: 12, paddingLeft: 16 }}
                            onPress={() => toggleReminder(reminder.id)}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.capsuleText, isChecked && styles.capsuleTextActive, { flex: 1 }]}>
                              {reminder.task}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity 
                            style={{ padding: 12 }} 
                            onPress={() => handleShowInfo(reminder.task)}
                            activeOpacity={0.5}
                          >
                            <Ionicons name="information-circle-outline" size={18} color="#8A9A92" />
                          </TouchableOpacity>

                          <TouchableOpacity 
                            style={{ padding: 12, paddingRight: 16 }}
                            onPress={() => toggleReminder(reminder.id)}
                            activeOpacity={0.7}
                          >
                            <View style={[styles.checkCircle, isChecked && styles.checkCircleActive]}>
                              {isChecked && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                            </View>
                          </TouchableOpacity>
                        </View>
                      )
                    });
                  })()}
                </View>
                
                <TouchableOpacity 
                  style={styles.aiFullBtn} 
                  onPress={() => router.push(`/plant/condition?plantId=${currentPlant.id}`)}
                >
                  <Ionicons name="scan-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.aiFullBtnText}>Cek Penyakit Pakai AI</Text>
                </TouchableOpacity>
              </>
            )}

            {isHarvested && (
               <View style={styles.emptyTaskContainer}>
                 <Text style={styles.emptyTaskText}>🎉 Tanaman ini sudah dipanen sebesar {currentPlant.harvestWeight} gram!</Text>
               </View>
            )}

            {/* RIWAYAT ANALISIS */}
            <View style={{ marginTop: 40 }}>
              <Text style={styles.sectionTitle}>Riwayat Analisis & Kondisi</Text>
              {currentPlant.conditions && currentPlant.conditions.length > 0 ? (
                 [...currentPlant.conditions].reverse().map((cond) => {
                // Determine color based on general condition or leaf color
                const isWarning = cond.generalCondition === 'pest_detected' || cond.generalCondition === 'root_problem' || cond.generalCondition === 'nutrient_issue' || cond.leafColor === 'yellowing' || cond.leafColor === 'brown' || cond.leafColor === 'wilting';
                
                return (
                  <View key={cond.id} style={styles.historyCard}>
                    <View style={styles.historyHeader}>
                        <Text style={styles.historyDate}>
                          {new Date(cond.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                          <View style={[styles.statusBadge, { backgroundColor: isWarning ? '#FCE8E8' : '#E8F2EF' }]}>
                            <Text style={[styles.statusBadgeText, { color: isWarning ? '#D9534F' : '#587C71' }]}>
                                {isWarning ? 'Perlu Perhatian' : 'Sehat'}
                            </Text>
                          </View>
                          <TouchableOpacity 
                            onPress={() => handleDeleteHistory(cond.id)}
                            style={{ padding: 4 }}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="trash-outline" size={16} color="#E53935" />
                          </TouchableOpacity>
                        </View>
                    </View>
                    
                    {cond.notes ? <Text style={styles.historyNotes}>Catatan: "{cond.notes}"</Text> : null}
                    
                    {cond.aiAnalysis && (
                      <View style={styles.historyAiResult}>
                        <Text style={styles.historyAiTitle}>Saran AI:</Text>
                        {cond.aiAnalysis.recommendations.slice(0, 2).map((rec, i) => (
                          <Text key={i} style={styles.historyAiText}>• {rec}</Text>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })
            ) : (
               <Text style={styles.emptyHistoryText}>Belum ada riwayat kondisi yang disimpan.</Text>
            )}
          </View>
        </View>
        ) : (
          <View style={styles.galleryContainer}>
            {currentPlant.conditions && currentPlant.conditions.filter(c => c.photoUri).length > 0 ? (
              <View style={styles.timelineWrapper}>
                {[...currentPlant.conditions].filter(c => c.photoUri).reverse().map((cond, idx) => (
                  <View key={cond.id} style={styles.timelineItem}>
                    <View style={styles.timelineDot} />
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineDate}>{new Date(cond.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</Text>
                      {/* Replace local image error by conditionally rendering Image */}
                      {cond.photoUri && (
                        <Image source={{ uri: cond.photoUri }} style={styles.timelineImage} />
                      )}
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyTaskContainer}>
                <Text style={styles.emptyTaskText}>Belum ada foto yang diunggah.</Text>
              </View>
            )}
          </View>
        )}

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
              <Text style={[styles.modalHeaderTitle, { color: '#E53935' }]}>{confirmTitle}</Text>
            </View>
            <Text style={styles.modalDescription}>{confirmMessage}</Text>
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
                  onConfirmAction();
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
    opacity: 0.6,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#DCE3D4',
    top: 140,
    right: -70,
    zIndex: 0,
    opacity: 0.5,
  },
  emptyText: { fontSize: 16, color: '#8A9A92', marginBottom: 24 },
  addBtn: { backgroundColor: '#587C71', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  addBtnText: { color: '#FFFFFF', fontWeight: '700' },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    zIndex: 1,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#DCE3D4',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  headerTitleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1A1D1E' },
  headerSubtitle: { fontSize: 14, color: '#8A9A92', fontWeight: '500', marginTop: 2 },
  
  aiFullBtn: {
    marginTop: 24,
    backgroundColor: '#587C71',
    flexDirection: 'row',
    borderRadius: 24,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiFullBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  
  content: { paddingHorizontal: 24, paddingTop: 16, zIndex: 1 },
  
  pillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  infoPill: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  pillLabel: { fontSize: 11, color: '#1A1D1E', fontWeight: '600', marginBottom: 4 },
  pillValue: { fontSize: 12, color: '#587C71', fontWeight: '700', textAlign: 'center' },

  circleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
  },
  innerContent: {
    transform: [{ rotate: '-45deg' }],
  },
  phaseIcon: {
    fontSize: 64,
  },

  sectionTitle: { fontSize: 18, fontWeight: '500', color: '#1A1D1E', marginBottom: 16 },
  
  tasksContainer: {
    gap: 12,
  },
  emptyTaskContainer: { padding: 16, backgroundColor: '#F0F5F2', borderRadius: 24, alignItems: 'center' },
  emptyTaskText: { color: '#587C71', fontWeight: '500' },
  
  capsuleTask: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    borderRadius: 24,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  capsuleTaskActive: {
    borderColor: '#A8C2B3',
    backgroundColor: '#F7FAF8',
  },
  capsuleText: {
    fontSize: 14,
    color: '#1A1D1E',
    fontWeight: '500',
    flex: 1,
  },
  capsuleTextActive: {
    color: '#8A9A92',
    textDecorationLine: 'line-through',
  },
  taskInfoBtn: {
    padding: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#1A1D1E',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  checkCircleActive: {
    backgroundColor: '#587C71',
    borderColor: '#587C71',
  },
  
  // History Styles
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#EBF0EC',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyDate: {
    fontSize: 13,
    color: '#8A9A92',
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  historyNotes: {
    fontSize: 13,
    color: '#334145',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  historyAiResult: {
    backgroundColor: '#F7FAF8',
    borderRadius: 12,
    padding: 12,
  },
  historyAiTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#587C71',
    marginBottom: 4,
  },
  historyAiText: {
    fontSize: 12,
    color: '#334145',
    marginBottom: 4,
  },
  emptyHistoryText: {
    color: '#8A9A92',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 16,
  },
  
  // Tabs
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F0F5F2',
    borderRadius: 24,
    padding: 4,
    marginBottom: 24,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  tabButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    color: '#8A9A92',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#334145',
  },

  // Harvest Button
  harvestBtn: {
    backgroundColor: '#F2994A',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#F2994A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  harvestBtnText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  harvestBtnSub: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
  },

  // Gallery Timeline
  galleryContainer: {
    paddingTop: 16,
  },
  timelineWrapper: {
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: '#EBF0EC',
    marginLeft: 16,
  },
  timelineItem: {
    marginBottom: 24,
    position: 'relative',
  },
  timelineDot: {
    position: 'absolute',
    left: -23,
    top: 4,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#587C71',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  timelineContent: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#EBF0EC',
    borderRadius: 16,
    padding: 12,
    marginLeft: 8,
  },
  timelineDate: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334145',
    marginBottom: 8,
  },
  timelineImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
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
  
  // Custom Confirmation Modal Styles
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

  // Premium Growth Simulator Styles in Detail
  infoPillSimulated: {
    borderColor: '#FFB6C1',
    backgroundColor: '#FFEBF0',
  },
  circleProgressBadge: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  circleProgressBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  simPanelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#EBF0EC',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  simPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
    paddingBottom: 8,
  },
  simPanelTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334145',
  },
  simResetBtn: {
    backgroundColor: '#FFE3EC',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#FFB6C1',
  },
  simResetBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E91E63',
  },
  simPanelControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  simPanelBtn: {
    padding: 4,
  },
  simPanelDayDisplay: {
    flex: 1,
    marginHorizontal: 16,
    backgroundColor: '#F7FAF8',
    borderRadius: 14,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2ECE7',
  },
  simPanelDayText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#334145',
  },
  simPanelSubText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#8A9A92',
    marginTop: 2,
  },
  simTimeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
    marginBottom: 14,
  },
  simTimelineItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FBF9',
    borderWidth: 1,
    borderColor: '#EBF0EC',
    borderRadius: 10,
    paddingVertical: 6,
    gap: 4,
  },
  simTimelineItemActive: {
    borderColor: '#587C71',
    backgroundColor: '#F0F5F2',
  },
  simTimelineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  simTimelineText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#8A9A92',
  },
  simTimelineTextActive: {
    color: '#334145',
    fontWeight: '700',
  },
  simTipsCard: {
    backgroundColor: '#FFFDF5',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 12,
  },
  simTipsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  simTipsText: {
    fontSize: 10,
    color: '#92400E',
    lineHeight: 14,
    fontWeight: '500',
  },
});
