import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, LayoutAnimation, Platform, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, HYDROPONIC_GUIDES, HYDROPONIC_METHODS, PLANT_TYPES } from '../../constants/hydroponics';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const GLOSSARY_TERMS = [
  { term: 'PPM', definition: 'Part Per Million. Angka yang menunjukkan tingkat kepekatan pupuk/nutrisi di dalam air.' },
  { term: 'pH', definition: 'Tingkat keasaman air. Tanaman hidroponik biasanya butuh pH sekitar 5.5 - 6.5.' },
  { term: 'AB Mix', definition: 'Nutrisi khusus hidroponik yang terdiri dari dua botol (A dan B). Jangan dicampur mentah-mentah!' },
  { term: 'Rockwool', definition: 'Media tanam mirip busa yang terbuat dari batuan leleh. Sangat bagus menyerap air untuk bibit.' },
  { term: 'Kutilang', definition: 'Kurus Tinggi Langsing. Penyakit tanaman yang kekurangan cahaya matahari sehingga tumbuhnya jelek.' },
  { term: 'Netpot', definition: 'Pot kecil berlubang tempat menaruh rockwool agar akar bisa turun ke air.' }
];

const HYDROPONIC_STEPS = [
  {
    id: 1,
    icon: 'cube-outline' as const,
    color: '#587C71',
    title: 'Siapkan Media Tanam',
    detail: 'Potong rockwool menjadi bentuk dadu berukuran sekitar 2×2 cm. Ini akan menjadi tempat menempelnya akar tanamanmu. Pastikan pisau atau gunting bersih agar tidak ada kuman yang menempel.',
    image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?w=600&auto=format&fit=crop&q=80',
    tip: 'Gunakan masker saat memotong rockwool kering karena serat halusnya cukup berdebu.'
  },
  {
    id: 2,
    icon: 'water-outline' as const,
    color: '#4A90D9',
    title: 'Basahi Rockwool',
    detail: 'Basahi rockwool menggunakan air bersih biasa (TANPA pupuk atau nutrisi apapun). Kondisi yang tepat adalah lembab merata, bukan basah sampai menetes. Peras pelan jika terlalu basah.',
    image: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=600&auto=format&fit=crop&q=80',
    tip: 'Gunakan air sumur atau air mineral biasa. Air PDAM sebaiknya diendapkan semalam dahulu.'
  },
  {
    id: 3,
    icon: 'leaf-outline' as const,
    color: '#5BAD72',
    title: 'Masukkan Benih ke Rockwool',
    detail: 'Buat lubang kecil di bagian tengah rockwool menggunakan tusuk gigi. Masukkan 1–2 benih ke dalam lubang. Jangan terlalu dalam — cukup sedalam 2–3 mm saja agar mudah berkecambah.',
    image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&auto=format&fit=crop&q=80',
    tip: 'Jangan tekan benih terlalu keras, biarkan ada rongga udara sedikit agar kecambah mudah pemecahannya.'
  },
  {
    id: 4,
    icon: 'moon-outline' as const,
    color: '#334145',
    title: 'Simpan di Tempat Teduh',
    detail: 'Letakkan rockwool berisi benih di nampan atau wadah tertutup. Simpan di tempat gelap atau teduh selama 1–2 hari sampai benih pecah dan kecambah kecil muncul.',
    image: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600&auto=format&fit=crop&q=80',
    tip: 'Periksa wadah setiap 12 jam. Jika rockwool terlihat agak kering, semprot tipis dengan air biasa.'
  },
  {
    id: 5,
    icon: 'sunny-outline' as const,
    color: '#F5A623',
    title: 'Pindah ke Netpot & Cahaya',
    detail: 'Setelah kecambah muncul, pindahkan rockwool ke dalam netpot. Pasang netpot di sistem hidroponik (bak air). Letakkan di tempat yang terkena cahaya matahari tidak langsung.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=80',
    tip: 'Jangan langsung dijemur di matahari terik seharian, mulailah dengan matahari pagi 2-3 jam.'
  },
  {
    id: 6,
    icon: 'flask-outline' as const,
    color: '#8A4FC7',
    title: 'Tambah Nutrisi AB Mix',
    detail: 'Larutkan AB Mix ke air sesuai takaran di kemasan. Pastikan akar terendam larutan nutrisi. Cek pH air secara rutin (target 5.5–6.5) dan ganti air setiap 5–7 hari.',
    image: 'https://images.unsplash.com/photo-1532456725050-61d0f5e1f0e4?w=600&auto=format&fit=crop&q=80',
    tip: 'Mulailah dengan kepekatan nutrisi rendah (sekitar 300-500 PPM) agar bibit muda tidak hangus.'
  },
  {
    id: 7,
    icon: 'timer-outline' as const,
    color: '#D9534F',
    title: 'Rawat Hingga Panen',
    detail: 'Pantau tanaman setiap hari. Perhatikan warna daun, level air, dan kebersihan akar. Panen biasanya siap dalam 3–6 minggu tergantung jenis tanaman. Gunakan fitur Pantau di aplikasi ini!',
    image: 'https://images.unsplash.com/photo-1508595165502-3e2652e5a40d?w=600&auto=format&fit=crop&q=80',
    tip: 'Lakukan panen di pagi atau sore hari saat suhu sejuk agar daun tetap segar dan tidak cepat layu.'
  },
];

const MICROGREEN_STEPS = [
  {
    id: 1,
    icon: 'grid-outline' as const,
    color: '#587C71',
    title: 'Siapkan Wadah & Media',
    detail: 'Gunakan wadah/nampan dangkal (tinggi 3–5 cm). Alasi bagian bawah dengan tisu basah, kapas, atau cocopeat tipis sebagai media tanam. Pastikan wadah memiliki lubang drainase.',
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&auto=format&fit=crop&q=80',
    tip: 'Pastikan wadah benar-benar bersih agar terhindar dari spora jamur yang merusak semaian.'
  },
  {
    id: 2,
    icon: 'water-outline' as const,
    color: '#4A90D9',
    title: 'Basahi Media Tanam',
    detail: 'Basahi media tanam dengan air bersih hingga lembab merata. Jika menggunakan cocopeat, pastikan tidak terlalu becek agar benih tidak membusuk.',
    image: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=600&auto=format&fit=crop&q=80',
    tip: 'Media yang ideal adalah lembab seperti spons yang diperas, bukan becek tergenang.'
  },
  {
    id: 3,
    icon: 'leaf-outline' as const,
    color: '#5BAD72',
    title: 'Tebar Benih Rapat',
    detail: 'Tebarkan benih secara merata dan cukup rapat di atas permukaan media tanam. Untuk microgreen, benih ditebar jauh lebih rapat dibandingkan menanam biasa.',
    image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&auto=format&fit=crop&q=80',
    tip: 'Benih tidak perlu ditutup tanah lagi, cukup ditekan lembut agar menempel di media.'
  },
  {
    id: 4,
    icon: 'moon-outline' as const,
    color: '#334145',
    title: 'Lakukan Blackout (Gelap)',
    detail: 'Tutup nampan dengan nampan lain atau plastik hitam selama 2–3 hari. Proses blackout ini memaksa kecambah tumbuh tinggi mencari cahaya (etiolasi) sehingga batang lebih panjang.',
    image: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600&auto=format&fit=crop&q=80',
    tip: 'Beri sedikit beban ringan di atas penutup agar akar benih terdorong kuat masuk ke dalam media.'
  },
  {
    id: 5,
    icon: 'sunny-outline' as const,
    color: '#F5A623',
    title: 'Buka Penutup & Beri Cahaya',
    detail: 'Setelah kecambah tumbuh 2–3 cm, buka penutup dan pindahkan ke tempat terang (cahaya matahari tidak langsung atau lampu grow). Semprot air 1–2 kali sehari agar tetap lembab.',
    image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=600&auto=format&fit=crop&q=80',
    tip: 'Daun awalnya akan berwarna kekuningan karena blackout, tapi akan segera hijau segar setelah terkena cahaya.'
  },
  {
    id: 6,
    icon: 'cut-outline' as const,
    color: '#D9534F',
    title: 'Panen dalam 7–14 Hari!',
    detail: 'Microgreen siap panen saat daun pertama (cotyledon) sudah terbuka sempurna — biasanya 7–14 hari setelah semai. Potong dengan gunting tajam tepat di atas media. Langsung cuci dan siap dimakan!',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600&auto=format&fit=crop&q=80',
    tip: 'Konsumsi segera setelah dipanen untuk mendapatkan nutrisi terbaik yang 40x lebih padat dari tanaman dewasa!'
  },
];

export default function GuideScreen() {
  const { method, plant } = useLocalSearchParams<{ method?: 'hidroponik' | 'microgreen'; plant?: string }>();

  const [expandedGuide, setExpandedGuide] = useState<string | null>(null);
  const [expandedMethod, setExpandedMethod] = useState<string | null>(null);
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [guideMethod, setGuideMethod] = useState<'hidroponik' | 'microgreen'>('hidroponik');

  // Reactively auto-switch guide tabs if a specific method is passed
  React.useEffect(() => {
    if (method === 'hidroponik' || method === 'microgreen') {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setGuideMethod(method);
    }
  }, [method]);

  const selectedPlant = plant ? PLANT_TYPES.find(p => p.id === plant) : null;

  const toggleStep = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedStep(expandedStep === id ? null : id);
  };

  const toggleGuide = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedGuide(expandedGuide === id ? null : id);
  };

  const toggleMethod = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedMethod(expandedMethod === id ? null : id);
  };

  const toggleTerm = (term: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedTerm(expandedTerm === term ? null : term);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Decorative Background Shapes */}
      <View style={styles.decorCircle1} pointerEvents="none" />
      <View style={styles.decorCircle2} pointerEvents="none" />

      {/* Premium Integrated Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={styles.titleIconWrapper}>
            <Ionicons name="book-outline" size={24} color="#587C71" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.mainTitle}>Panduan Belajar</Text>
            <Text style={styles.subtitle}>Kuasai teknik menanam modern dari nol</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* ── CARA MENANAM STEP BY STEP ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>🌱 Cara Menanam dari Awal</Text>
        </View>
        <Text style={styles.sectionDesc}>Pilih metode tanammu di bawah, lalu ikuti langkah-langkahnya:</Text>

        {/* Toggle Metode */}
        <View style={styles.methodToggle}>
          <TouchableOpacity
            style={[styles.methodToggleBtn, guideMethod === 'hidroponik' && styles.methodToggleBtnActive]}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setGuideMethod('hidroponik');
              setExpandedStep(null);
            }}
          >
            <Ionicons name="water" size={16} color={guideMethod === 'hidroponik' ? '#FFFFFF' : '#587C71'} />
            <Text style={[styles.methodToggleText, guideMethod === 'hidroponik' && styles.methodToggleTextActive]}>Hidroponik</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.methodToggleBtn, guideMethod === 'microgreen' && styles.methodToggleBtnActive]}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setGuideMethod('microgreen');
              setExpandedStep(null);
            }}
          >
            <Ionicons name="nutrition" size={16} color={guideMethod === 'microgreen' ? '#FFFFFF' : '#587C71'} />
            <Text style={[styles.methodToggleText, guideMethod === 'microgreen' && styles.methodToggleTextActive]}>Microgreen</Text>
          </TouchableOpacity>
        </View>

        {/* 🌿 Customized Plant Recommendation Card */}
        {selectedPlant && (
          <View style={styles.plantSpecialCard}>
            <View style={styles.plantSpecialHeader}>
              <Text style={styles.plantSpecialIcon}>{selectedPlant.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.plantSpecialTitle}>Rekomendasi Spesifik: {selectedPlant.name}</Text>
                <Text style={styles.plantSpecialSubtitle}>Disusun khusus untuk metode {guideMethod === 'hidroponik' ? 'Hidroponik' : 'Microgreen'}</Text>
              </View>
            </View>
            <View style={styles.plantSpecialDivider} />
            <View style={styles.plantSpecialBody}>
              <Text style={styles.plantSpecialText}>
                🟢 <Text style={{ fontWeight: '700' }}>Estimasi Panen:</Text> {selectedPlant.growthDays} hari (tingkat kesulitan: {selectedPlant.difficulty || 'Mudah'}).
              </Text>
              {guideMethod === 'hidroponik' ? (
                <Text style={styles.plantSpecialText}>
                  💧 <Text style={{ fontWeight: '700' }}>Nutrisi AB Mix:</Text> Jaga larutan nutrisi {selectedPlant.id === 'cabai' || selectedPlant.id === 'tomat' ? 'di kisaran 800 - 1200 PPM' : 'di kisaran 500 - 800 PPM'} dan pastikan akar menyentuh air nutrisi secara merata.
                </Text>
              ) : (
                <Text style={styles.plantSpecialText}>
                  🌱 <Text style={{ fontWeight: '700' }}>Teknik Semai:</Text> Taburkan benih {selectedPlant.name} dengan rapat merata di atas nampan tisu/media basah, lalu lakukan penutupan gelap (blackout) selama 2-3 hari.
                </Text>
              )}
            </View>
          </View>
        )}

        {(guideMethod === 'hidroponik' ? HYDROPONIC_STEPS : MICROGREEN_STEPS).map((step, index) => {
          const isOpen = expandedStep === step.id;
          return (
            <TouchableOpacity
              key={step.id}
              style={[styles.stepCard, isOpen && styles.stepCardOpen]}
              onPress={() => toggleStep(step.id)}
              activeOpacity={0.9}
            >
              <View style={styles.stepRow}>
                <View style={[styles.stepCircle, { backgroundColor: step.color + '20', borderColor: step.color }]}>
                  <Ionicons name={step.icon} size={20} color={step.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepNumber}>LANGKAH {index + 1}</Text>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                </View>
                <View style={styles.expandCircle}>
                  <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#587C71" />
                </View>
              </View>

              {isOpen && (
                <View style={styles.stepDetail}>
                  <Text style={styles.stepDetailText}>{step.detail}</Text>
                  <View style={styles.tipBox}>
                    <View style={styles.tipBoxHeader}>
                      <Ionicons name="bulb" size={16} color="#E2A54A" style={{ marginRight: 6 }} />
                      <Text style={styles.tipBoxTitle}>Tips Pro</Text>
                    </View>
                    <Text style={styles.tipBoxText}>{step.tip}</Text>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── KAMUS PEMULA ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📖 Kamus Pemula</Text>
        <Text style={styles.sectionDesc}>Klik kartu istilah di bawah untuk melihat definisinya:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.glossaryScroll}>
          {GLOSSARY_TERMS.map((item, idx) => {
            const isTermOpen = expandedTerm === item.term;
            return (
              <TouchableOpacity
                key={idx}
                style={[styles.glossaryCard, isTermOpen && styles.glossaryCardExpanded]}
                onPress={() => toggleTerm(item.term)}
                activeOpacity={0.8}
              >
                <View style={styles.glossaryHeaderRow}>
                  <Text style={styles.glossaryTerm}>{item.term}</Text>
                  <Ionicons name={isTermOpen ? "close-circle" : "arrow-forward-circle"} size={16} color="#587C71" />
                </View>
                {isTermOpen && (
                  <Text style={styles.glossaryDef}>{item.definition}</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── PANDUAN DASAR ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Panduan Dasar</Text>
        {HYDROPONIC_GUIDES.map(guide => {
          const isGuideOpen = expandedGuide === guide.id;
          return (
            <TouchableOpacity
              key={guide.id}
              style={[styles.guideCard, isGuideOpen && styles.guideCardExpanded]}
              onPress={() => toggleGuide(guide.id)}
              activeOpacity={0.8}
            >
              <View style={styles.guideHeader}>
                <View style={styles.guideIconWrapper}>
                  <Text style={styles.guideIconText}>{guide.icon}</Text>
                </View>
                <Text style={styles.guideTitle}>{guide.title}</Text>
                <Ionicons name={isGuideOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#8A9A92" style={{ marginLeft: 8 }} />
              </View>
              {isGuideOpen && (
                <View style={styles.guideContent}>
                  <Text style={styles.guideText}>{guide.content}</Text>
                  <View style={styles.tipsList}>
                    <Text style={styles.tipsTitle}>💡 Tips:</Text>
                    {guide.tips.map((tip, i) => (
                      <View key={i} style={styles.tipRow}>
                        <Text style={styles.tipBullet}>•</Text>
                        <Text style={styles.tipText}>{tip}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
 
      {/* ── METODE HIDROPONIK ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔧 Metode Hidroponik</Text>
        {HYDROPONIC_METHODS.map(method => {
          const isMethodOpen = expandedMethod === method.id;
          return (
            <TouchableOpacity
              key={method.id}
              style={[styles.methodCard, isMethodOpen && styles.methodCardExpanded]}
              onPress={() => toggleMethod(method.id)}
              activeOpacity={0.8}
            >
              <View style={styles.methodHeader}>
                <View style={styles.guideIconWrapper}>
                  <Text style={styles.guideIconText}>{method.icon}</Text>
                </View>
                <Text style={styles.methodName}>{method.name}</Text>
                <Ionicons name={isMethodOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#8A9A92" style={{ marginLeft: 8 }} />
              </View>
              {isMethodOpen && (
                <Text style={styles.methodDesc}>{(method as any).detailedDescription || method.description}</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={{ height: 120 }} />
    </ScrollView>
  </SafeAreaView>
);
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F5' },
  scrollContainer: { flex: 1 },
  content: { paddingBottom: 16, paddingTop: 8 },

  // Decorative Shapes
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

  // Premium Header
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

  section: { marginBottom: 28, paddingHorizontal: 20 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#334145', marginBottom: 14 },
  sectionDesc: { fontSize: 13, color: '#8A9A92', marginBottom: 16, lineHeight: 18 },

  // Method Toggle
  methodToggle: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  methodToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    backgroundColor: '#FFFFFF',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  methodToggleBtnActive: {
    backgroundColor: '#587C71',
    borderColor: '#587C71',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  methodToggleText: { fontSize: 14, fontWeight: '700', color: '#587C71' },
  methodToggleTextActive: { color: '#FFFFFF' },

  // Planting Steps
  stepCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  stepCardOpen: {
    borderColor: '#587C71',
    borderWidth: 2,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  stepCoverImage: {
    width: '120%',
    height: 120,
    marginHorizontal: '-10%',
    marginTop: '-10%',
    marginBottom: 16,
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepCircle: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  stepNumber: { fontSize: 9, color: '#8A9A92', fontWeight: '800', marginBottom: 2, letterSpacing: 1 },
  stepTitle: { fontSize: 15, fontWeight: '800', color: '#334145' },
  expandCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F4F7F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDetail: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#CADCD0' },
  stepDetailText: { fontSize: 14, color: '#587C71', lineHeight: 22, marginBottom: 14 },

  // Tip box
  tipBox: {
    backgroundColor: '#FFF9EE',
    borderRadius: 16,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#E2A54A',
  },
  tipBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  tipBoxTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A7731E',
  },
  tipBoxText: {
    fontSize: 12,
    color: '#826535',
    lineHeight: 18,
  },

  // Glossary
  glossaryScroll: { flexDirection: 'row', gap: 12, paddingBottom: 8, paddingHorizontal: 4 },
  glossaryCard: {
    backgroundColor: '#F0F5F2',
    borderRadius: 20,
    padding: 16,
    width: 150,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  glossaryCardExpanded: {
    width: 220,
    backgroundColor: '#FFFFFF',
    borderColor: '#587C71',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  glossaryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  glossaryTerm: { fontSize: 14, fontWeight: '800', color: '#334145' },
  glossaryDef: { fontSize: 12, color: '#587C71', lineHeight: 18, marginTop: 10 },

  // Guides
  guideCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  guideCardExpanded: { borderColor: '#587C71' },
  guideHeader: { flexDirection: 'row', alignItems: 'center' },
  guideIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8EFE3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#CADCD0',
  },
  guideIconText: {
    fontSize: 18,
  },
  guideTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: '#334145' },
  guideContent: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#CADCD0' },
  guideText: { fontSize: 13, color: '#6A7B73', lineHeight: 20, marginBottom: 12 },
  tipsList: { backgroundColor: '#F4F7F5', borderRadius: 12, padding: 12 },
  tipsTitle: { fontSize: 13, fontWeight: '800', color: '#587C71', marginBottom: 8 },
  tipRow: { flexDirection: 'row', marginBottom: 6 },
  tipBullet: { color: '#587C71', marginRight: 8, fontSize: 13 },
  tipText: { flex: 1, fontSize: 12, color: '#587C71', lineHeight: 18 },

  // Methods
  methodCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  methodCardExpanded: { borderColor: '#587C71' },
  methodHeader: { flexDirection: 'row', alignItems: 'center' },
  methodIcon: { fontSize: 22, marginRight: 12 },
  methodName: { flex: 1, fontSize: 14, fontWeight: '700', color: '#334145' },
  methodDesc: { marginTop: 10, fontSize: 13, color: '#6A7B73', lineHeight: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#EBF0EC' },

  // Specialized Plant Card
  plantSpecialCard: {
    backgroundColor: '#E8EFE3',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#A4B8A9',
  },
  plantSpecialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  plantSpecialIcon: {
    fontSize: 28,
  },
  plantSpecialTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334145',
  },
  plantSpecialSubtitle: {
    fontSize: 11,
    color: '#587C71',
    fontWeight: '600',
  },
  plantSpecialDivider: {
    height: 1,
    backgroundColor: '#A4B8A9',
    opacity: 0.3,
    marginVertical: 12,
  },
  plantSpecialBody: {
    gap: 6,
  },
  plantSpecialText: {
    fontSize: 12,
    color: '#334145',
    lineHeight: 18,
  },
});
