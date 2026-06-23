import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, SafeAreaView, Dimensions, Platform, Animated, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlants } from '../../context/PlantContext';
import { useAuth } from '../../context/AuthContext';
import { generateReminders } from '../../utils/plantHelpers';
import { PLANT_TYPES } from '../../constants/hydroponics';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';

// Configure how notifications are handled when the app is active
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const { width } = Dimensions.get('window');

const HYDROPONIC_INSIGHTS = [
  "Nggak pakai tanah? Nggak masalah! Kangkung suka air, kamu bisa mulai tanam di ember atau wadah bekas.",
  "Selada membutuhkan suhu air nutrisi yang sejuk (di bawah 28°C) agar daunnya renyah dan tidak terasa pahit.",
  "Jaga kebersihan air bak nutrisi! Bakteri menyukai air hangat yang tergenang. Rutin bersihkan wadah seminggu sekali.",
  "Tanaman hidroponik butuh sinar matahari pagi minimal 4-6 jam sehari agar tidak kerdil atau terkena kutilang.",
  "Ingin daun selada lebih hijau dan sehat? Pastikan nilai ppm nutrisi AB-Mix berkisar antara 600-800 ppm saat fase awal.",
  "Rutin cek pH air nutrisimu! Tanaman paling mudah menyerap makanan pada tingkat pH yang ideal, yaitu 5.5 sampai 6.5.",
  "Kadar oksigen terlarut sangat penting untuk pertumbuhan akar. Mengaduk air bak nutrisi sesekali bisa membantu lho!",
  "Bayam merah sangat menyukai sinar matahari penuh. Taruh di tempat yang paling terik agar warnanya merah merona.",
  "Punya spons dapur bekas yang bersih? Spons bisa menjadi alternatif media semai yang baik pengganti rockwool.",
  "Saat tanaman berumur di atas 2 minggu, periksa bagian bawah daun secara berkala untuk mendeteksi hama kutu daun.",
  "Metode sumbu (Wick System) adalah cara termudah bagi pemula. Pastikan kain flanel menyentuh air nutrisi dengan pas!",
  "Air sumur atau air buangan AC sangat bagus untuk hidroponik karena memiliki nilai ppm dasar yang sangat rendah.",
  "Nutrisi AB-Mix jangan dicampur dalam bentuk pekat secara langsung ya! Campurkan masing-masing pekat A dan B secara terpisah terlebih dahulu.",
  "Beri jarak antar netpot tanaman saat bertumbuh besar. Sirkulasi udara yang lancar akan mencegah pembusukan batang.",
  "Penyemaian benih yang berhasil ditandai dengan pecahnya biji (sprout) dalam waktu 24-48 jam. Segera jemur di bawah sinar matahari!"
];

export default function Dashboard() {
  const { plants, loading, completedReminders } = usePlants();
  const { user } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [insightIndex, setInsightIndex] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Ambil inisial dari email user
  const userInitial = user?.email?.[0]?.toUpperCase() || '?';
  const userEmail = user?.email || '';

  const requestPermissions = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  };

  const triggerLocalNotification = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        Alert.alert(
          'Izin Ditolak ⚠️',
          'Aplikasi membutuhkan izin notifikasi agar dapat mengirim pengingat. Silakan aktifkan izin notifikasi untuk PASITA di pengaturan HP Anda.'
        );
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "🌱 Pengingat Perawatan PASITA",
          body: "Halo Petani Modern! Waktunya mengecek larutan nutrisi dan nilai pH tanaman hidroponik Anda hari ini agar tetap subur dan segar! 🥬✨",
          sound: true,
        },
        trigger: null,
      });

      Alert.alert(
        'Notifikasi Terkirim! 🎉',
        'Notifikasi uji coba berhasil dikirim. Silakan periksa panel notifikasi HP Anda!'
      );
    } catch (error) {
      console.error('Gagal mengirim notifikasi:', error);
      Alert.alert('Error ⚠️', 'Gagal mengirimkan notifikasi uji coba.');
    }
  };

  useEffect(() => {
    const rand = Math.floor(Math.random() * HYDROPONIC_INSIGHTS.length);
    setInsightIndex(rand);
  }, []);

  useEffect(() => {
    if (plants.length === 0 && !loading) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          })
        ])
      ).start();
    }
  }, [plants.length, loading]);

  const onRefresh = () => {
    setRefreshing(true);
    const rand = Math.floor(Math.random() * HYDROPONIC_INSIGHTS.length);
    setInsightIndex(rand);
    setTimeout(() => setRefreshing(false), 500);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingIcon}>🌱</Text>
          <Text style={styles.loadingText}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // --- LOGIC: Sort plants by urgency & limit to 5 ---
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const urgentPlants = [...plants].filter(p => p.status !== 'harvested').sort((a, b) => {
    const aReminders = generateReminders(a).filter(r => new Date(r.dueDate).getTime() <= today.getTime() && !completedReminders.includes(r.id));
    const bReminders = generateReminders(b).filter(r => new Date(r.dueDate).getTime() <= today.getTime() && !completedReminders.includes(r.id));
    return bReminders.length - aReminders.length;
  });

  const carouselPlants = urgentPlants.slice(0, 5);
  const harvestedPlants = plants.filter(p => p.status === 'harvested');

  // Reminders for today
  const allReminders = plants.flatMap(p => generateReminders(p));
  const todayReminders = allReminders.filter(r => {
    const dueDate = new Date(r.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate.getTime() === today.getTime() && !completedReminders.includes(r.id);
  });

  const handleScroll = (event: any) => {
    const slideSize = width - 32;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    setActiveSlide(Math.round(index));
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.profileSection}>
        {/* Avatar berbasis inisial — tidak perlu network request */}
        <TouchableOpacity
          style={styles.avatarCircle}
          onPress={() => router.push('/(tabs)/profile')}
        >
          <Text style={styles.avatarInitial}>{userInitial}</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.greetingSubText}>Halo, Petani Modern! 👋</Text>
          <Text style={styles.greetingMainText} numberOfLines={1}>
            {userEmail.split('@')[0] || 'Selamat datang'}
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TouchableOpacity style={styles.notificationIcon} onPress={() => router.push('/plant/add')}>
          <Ionicons name="add" size={22} color="#587C71" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.notificationIcon} onPress={() => router.push('/notifications')}>
          <Ionicons name="notifications-outline" size={20} color="#587C71" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderInsightCard = () => (
    <View style={styles.insightCard}>
      <View style={styles.insightHeader}>
        <View style={styles.insightIconWrapper}>
          <Ionicons name="bulb-outline" size={16} color="#728B78" />
        </View>
        <Text style={styles.insightTitle}>Insight Harian</Text>
      </View>
      <View style={styles.insightContentRow}>
        <View style={styles.insightDivider} />
        <Text style={styles.insightText}>
          {HYDROPONIC_INSIGHTS[insightIndex]}
        </Text>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconCircle}>
          <Ionicons name="leaf-outline" size={24} color="#728B78" />
        </View>
        <Text style={styles.emptyTitle}>Belum ada tanaman</Text>
        <Text style={styles.emptySubtitle}>Langkah 1: Mulai dengan menambahkan tanaman hidroponik pertamamu di sini 👇</Text>
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity style={styles.emptyButton} onPress={() => router.push('/plant/add')}>
            <Text style={styles.emptyButtonText}>+ Tambah Tanaman</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {renderInsightCard()}

      <LinearGradient
        colors={['#587C71', '#DCE3D4']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.panduanCard}
      >
        <View style={styles.panduanTextContainer}>
          <Text style={styles.panduanTitle}>Panduan dan Tips</Text>
          <Text style={styles.panduanSubtitle}>Temukan panduan dan cara merawat tanaman yang tepat di setiap tahap tumbuhnya.</Text>
        </View>
        <TouchableOpacity style={styles.panduanArrowBtn} onPress={() => router.push('/(tabs)/guide')}>
          <Ionicons name="chevron-forward" size={20} color="#587C71" />
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );

  const renderFilledState = () => (
    <View style={styles.filledStateContainer}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={{ marginHorizontal: -24 }}
        contentContainerStyle={[styles.carouselContainer, { paddingHorizontal: 24 }]}
        snapToInterval={width - 32}
        snapToAlignment="center"
        decelerationRate="fast"
      >
        {carouselPlants.map((plant, index) => {
          // Calculate planting duration
          const plantingDate = new Date(plant.plantedDate);
          plantingDate.setHours(0,0,0,0);
          const localToday = new Date();
          localToday.setHours(0,0,0,0);
          const diffTime = localToday.getTime() - plantingDate.getTime();
          const diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
          const dateStr = `${plantingDate.getDate().toString().padStart(2, '0')}.${(plantingDate.getMonth() + 1).toString().padStart(2, '0')}.${plantingDate.getFullYear()}`;
          
          // Estimate harvest based on plant type & method
          // Microgreen punya durasi berbeda per tanaman (lebih cepat dari hidroponik)
          const plantDef = PLANT_TYPES.find(p => p.id === plant.typeId);
          const totalGrowthDays = plant.methodId === 'microgreen'
            ? (plantDef?.microgreenDays ?? 14)
            : (plantDef?.growthDays ?? 30);
          const daysToHarvest = Math.max(0, totalGrowthDays - diffDays);

          return (
            <TouchableOpacity 
              key={plant.id} 
              style={[styles.plantCarouselCard, { width: width - 48, marginRight: index === carouselPlants.length - 1 ? 0 : 16 }]}
              activeOpacity={0.9}
              onPress={() => router.push(`/plant/monitor-detail?plantId=${plant.id}`)}
            >
              <Text style={styles.plantCardTitle}>{plant.name}</Text>
              <Text style={styles.plantCardSubtitle}>
                {diffDays === 0 ? 'mulai ditanam hari ini' : `mulai ditanam ${diffDays} hari lalu`} - {dateStr}
              </Text>

              <View style={styles.plantGrid}>
                <View style={styles.plantGridLeft}>
                  <View style={styles.gridCellWhite}>
                    <Text style={styles.gridCellLabel}>Kondisi tanaman</Text>
                    <Text style={styles.gridCellMainTextDark}>{plant.status === 'normal' ? 'Normal' : 'Warning'}</Text>
                  </View>
                  <View style={[styles.gridCellTealDark, daysToHarvest === 0 && { backgroundColor: '#FF9800' }]}>
                    <Text style={styles.gridCellLabelWhite}>Estimasi panen</Text>
                    {daysToHarvest === 0 ? (
                      <Text style={styles.gridCellMainTextWhite}>🎉 SIAP PANEN!</Text>
                    ) : (
                      <Text style={styles.gridCellMainTextWhite}>{daysToHarvest} hari lagi</Text>
                    )}
                  </View>
                </View>
                <View style={styles.plantGridRight}>
                  <Text style={styles.gridCellLabelWhite}>Perawatan terakhir</Text>
                  
                  {(() => {
                    // Ekstrak data perawatan dari ID pengingat yang sudah selesai
                    // Format ID: plantId_taskName_dueDateISOString
                    const pastTasks = completedReminders
                      .filter(id => id.startsWith(`${plant.id}_`))
                      .map(id => {
                        const parts = id.split('_');
                        const dateStr = parts.pop();
                        parts.shift(); // hapus plantId
                        const taskName = parts.join('_');
                        return { task: taskName, date: new Date(dateStr || '') };
                      })
                      .sort((a, b) => b.date.getTime() - a.date.getTime())
                      .slice(0, 2);

                    if (pastTasks.length === 0) {
                      return (
                        <View style={{ marginTop: 8 }}>
                          <Text style={styles.gridCellMainTextWhiteSmall}>Belum ada</Text>
                          <Text style={styles.gridCellLabelWhiteOpacity}>perawatan</Text>
                        </View>
                      );
                    }

                    return pastTasks.map((t, idx) => {
                      const diffDays = Math.floor((today.getTime() - t.date.getTime()) / (1000 * 60 * 60 * 24));
                      let timeAgo = `${diffDays} hari lalu`;
                      if (diffDays === 0) timeAgo = 'hari ini';
                      else if (diffDays === 1) timeAgo = 'kemarin';
                      
                      return (
                        <View key={idx} style={{ marginTop: idx > 0 ? 10 : 4 }}>
                          <Text style={styles.gridCellMainTextWhiteSmall} numberOfLines={1}>{t.task}</Text>
                          <Text style={styles.gridCellLabelWhiteOpacity}>({timeAgo})</Text>
                        </View>
                      );
                    });
                  })()}
                  
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.paginationContainer}>
        {carouselPlants.map((_, i) => (
          <View key={i} style={[styles.dot, activeSlide === i && styles.dotActive]} />
        ))}
      </View>

      {renderInsightCard()}

      <Text style={styles.sectionTitle}>Jangan lupa!</Text>
      
      {todayReminders.length > 0 ? (
        todayReminders.map(r => (
          <TouchableOpacity 
            key={r.id} 
            style={styles.reminderPill}
            onPress={() => router.push('/(tabs)/reminders')}
          >
            <Text style={styles.reminderPillText}>{r.task} untuk {r.plantName}</Text>
            <View style={styles.reminderCircle} />
          </TouchableOpacity>
        ))
      ) : (
        <View style={styles.reminderPill}>
          <Text style={styles.reminderPillText}>Semua tugas selesai hari ini!</Text>
          <Ionicons name="checkmark-circle" size={24} color="#587C71" />
        </View>
      )}

      {/* Trophy Room / Gudang Panen */}
      {harvestedPlants.length > 0 && (
        <View style={styles.trophyRoom}>
          <Text style={styles.sectionTitle}>🏆 Gudang Panen</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trophyScroll}>
            {harvestedPlants.map(hp => (
              <View key={hp.id} style={styles.trophyCard}>
                <Text style={styles.trophyIcon}>🏅</Text>
                <Text style={styles.trophyName}>{hp.name}</Text>
                <Text style={styles.trophyWeight}>{hp.harvestWeight ? `${hp.harvestWeight}g` : 'Sukses'}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Button to see all plants if there are many */}
      {plants.length > 5 && (
        <TouchableOpacity style={styles.seeAllButton} onPress={() => router.push('/(tabs)/plants')}>
          <Text style={styles.seeAllButtonText}>Lihat Semua Tanaman ({plants.length})</Text>
        </TouchableOpacity>
      )}

    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Decorative Background Shapes */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />
      <View style={styles.decorCircle3} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#587C71" />}
      >
        {renderHeader()}

        {plants.length === 0 ? renderEmptyState() : renderFilledState()}

        <View style={{ height: 100 }} /> {/* Padding for absolute tab bar */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAF8',
  },
  decorCircle1: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#E8EFE3',
    top: -100,
    right: -50,
    zIndex: 0,
    opacity: 0.6,
  },
  decorCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#DCE3D4',
    top: 40,
    right: -80,
    zIndex: 0,
    opacity: 0.6,
  },
  decorCircle3: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#E8EFE3',
    top: -50,
    left: -90,
    zIndex: 0,
    opacity: 0.4,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
    zIndex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  loadingText: {
    color: '#A0A0A0',
    fontSize: 16,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#334145',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8EFE3',
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  greetingSubText: {
    fontSize: 13,
    color: '#8A9A92',
    marginBottom: 2,
  },
  greetingMainText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1D1E',
  },
  notificationIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E0E8E3',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  
  // Empty State Styles
  emptyStateContainer: {
    gap: 16,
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
    paddingHorizontal: 20,
    lineHeight: 18,
  },
  emptyButton: {
    backgroundColor: '#587C71',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 20,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },

  // Shared Insight Card
  insightCard: {
    backgroundColor: '#E8EFE3',
    borderRadius: 24,
    padding: 20,
    marginBottom: 8,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightIconWrapper: {
    marginRight: 8,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#587C71',
  },
  insightContentRow: {
    flexDirection: 'row',
  },
  insightDivider: {
    width: 1,
    backgroundColor: '#B6C4AD',
    marginRight: 16,
    marginLeft: 6,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    color: '#587C71',
    lineHeight: 20,
  },

  // Panduan Card (Empty State)
  panduanCard: {
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  panduanTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  panduanTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  panduanSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
    lineHeight: 18,
  },
  panduanArrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Filled State Styles
  filledStateContainer: {
    width: '100%',
  },
  carouselContainer: {
    paddingBottom: 8,
  },
  plantCarouselCard: {
    backgroundColor: '#587C71',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  plantCardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  plantCardSubtitle: {
    fontSize: 12,
    color: '#E8EFE3',
    opacity: 0.8,
    marginBottom: 16,
  },
  plantGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  plantGridLeft: {
    flex: 1.1,
    gap: 8,
  },
  plantGridRight: {
    flex: 1,
    backgroundColor: '#4A6B60',
    borderRadius: 16,
    padding: 12,
    justifyContent: 'center',
  },
  gridCellWhite: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
  },
  gridCellTealDark: {
    backgroundColor: '#728B78',
    borderRadius: 12,
    padding: 10,
  },
  gridCellLabel: {
    fontSize: 10,
    color: '#8A9A92',
    marginBottom: 2,
  },
  gridCellLabelWhite: {
    fontSize: 10,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 2,
  },
  gridCellLabelWhiteOpacity: {
    fontSize: 10,
    color: '#FFFFFF',
    opacity: 0.6,
  },
  gridCellMainTextDark: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334145',
  },
  gridCellMainTextWhite: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  gridCellMainTextWhiteSmall: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D9E6E6',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#587C71',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1D1E',
    marginTop: 16,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  reminderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  reminderPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1A1D1E',
    flex: 1,
  },
  reminderCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#B6C4AD',
  },
  seeAllButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 8,
  },
  seeAllButtonText: {
    color: '#587C71',
    fontWeight: '600',
    fontSize: 14,
  },
  
  // Trophy Room
  trophyRoom: {
    marginTop: 8,
    marginBottom: 16,
  },
  trophyScroll: {
    gap: 12,
  },
  trophyCard: {
    backgroundColor: '#FFF9E6',
    borderWidth: 1.5,
    borderColor: '#FFE4A0',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    width: 110,
  },
  trophyIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  trophyName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B37D00',
    textAlign: 'center',
    marginBottom: 2,
  },
  trophyWeight: {
    fontSize: 11,
    color: '#D49A1C',
    fontWeight: '600',
  }
});
