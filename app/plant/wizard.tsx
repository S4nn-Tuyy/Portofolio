import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Animated, SafeAreaView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantContext';

const { width } = Dimensions.get('window');

const WIZARD_STEPS = [
  {
    id: 1,
    title: 'Siapkan Media Tanam',
    description: 'Potong rockwool menjadi bentuk dadu dengan ukuran sekitar 2x2 cm. Rockwool ini akan menjadi tempat menempelnya akar tanamanmu.',
    icon: 'cube-outline',
    color: '#8A9A92',
  },
  {
    id: 2,
    title: 'Basahi Rockwool',
    description: 'Basahi rockwool dengan air bersih biasa (TANPA pupuk/nutrisi). Jangan terlalu basah sampai menetes, cukup lembab saja.',
    icon: 'water-outline',
    color: '#587C71',
  },
  {
    id: 3,
    title: 'Masukkan Benih',
    description: 'Buat lubang kecil di tengah rockwool menggunakan tusuk gigi. Masukkan 1-2 benih ke dalam lubang tersebut. Jangan terlalu dalam!',
    icon: 'leaf-outline',
    color: '#728B78',
  },
  {
    id: 4,
    title: 'Simpan di Tempat Teduh',
    description: 'Taruh di nampan dan simpan di tempat yang gelap/teduh selama 1-2 hari sampai benih pecah dan mengeluarkan kecambah kecil (sprout).',
    icon: 'moon-outline',
    color: '#334145',
  }
];

export default function PlantingWizardScreen() {
  const router = useRouter();
  const { plantId } = useLocalSearchParams();
  const { getPlant } = usePlants();
  const plant = getPlant(plantId as string);

  const [activeStep, setActiveStep] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);

  const handleNext = () => {
    if (activeStep < WIZARD_STEPS.length - 1) {
      scrollViewRef.current?.scrollTo({ x: (activeStep + 1) * width, animated: true });
    } else {
      router.replace('/(tabs)/dashboard');
    }
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false, listener: (e: any) => {
      const idx = Math.round(e.nativeEvent.contentOffset.x / width);
      if (idx !== activeStep) setActiveStep(idx);
    }}
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.skipBtn} onPress={() => router.replace('/(tabs)/dashboard')}>
          <Text style={styles.skipText}>Lewati Panduan</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.progressContainer}>
        {WIZARD_STEPS.map((step, index) => {
          const isActive = index <= activeStep;
          return (
            <View key={step.id} style={[styles.progressSegment, isActive && styles.progressSegmentActive]} />
          );
        })}
      </View>

      <Text style={styles.welcomeText}>Panduan Hari Pertama: {plant?.name || 'Tanaman Baru'}</Text>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {WIZARD_STEPS.map((step, index) => (
          <View key={step.id} style={styles.stepContainer}>
            <View style={[styles.iconCircle, { backgroundColor: step.color + '15', borderColor: step.color }]}>
              <Ionicons name={step.icon as any} size={80} color={step.color} />
            </View>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepDescription}>{step.description}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleNext} activeOpacity={0.8}>
          <Text style={styles.actionBtnText}>
            {activeStep === WIZARD_STEPS.length - 1 ? 'Selesai & Ke Dashboard' : 'Langkah Selanjutnya'}
          </Text>
          <Ionicons 
            name={activeStep === WIZARD_STEPS.length - 1 ? 'checkmark' : 'arrow-forward'} 
            size={20} 
            color="#FFFFFF" 
            style={{ marginLeft: 8 }} 
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { alignItems: 'flex-end', padding: 24 },
  skipBtn: { padding: 8 },
  skipText: { color: '#8A9A92', fontWeight: '600', fontSize: 14 },
  progressContainer: { flexDirection: 'row', paddingHorizontal: 24, gap: 8, marginBottom: 24 },
  progressSegment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#EBF0EC' },
  progressSegmentActive: { backgroundColor: '#587C71' },
  welcomeText: { fontSize: 20, fontWeight: '700', color: '#1A1D1E', paddingHorizontal: 24, marginBottom: 16 },
  scrollView: { flex: 1 },
  stepContainer: { width, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  iconCircle: { width: 180, height: 180, borderRadius: 90, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginBottom: 40 },
  stepTitle: { fontSize: 24, fontWeight: '700', color: '#334145', marginBottom: 16, textAlign: 'center' },
  stepDescription: { fontSize: 16, color: '#8A9A92', textAlign: 'center', lineHeight: 24 },
  footer: { padding: 24, paddingBottom: 40 },
  actionBtn: { backgroundColor: '#587C71', flexDirection: 'row', height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', shadowColor: '#587C71', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  actionBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' }
});
