import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlants } from '../../context/PlantContext';
import { PLANT_TYPES, PlantType } from '../../constants/hydroponics';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AddPlantScreen() {
  const { addPlant } = usePlants();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedPlantType, setSelectedPlantType] = useState<PlantType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeTab, setActiveTab] = useState<'semua' | 'hidroponik' | 'microgreen'>('semua');

  const [name, setName] = useState('');
  const [methodId, setMethodId] = useState('');
  const [plantedDateInput, setPlantedDateInput] = useState(new Date().toISOString().split('T')[0]);
  const [plantedDate, setPlantedDate] = useState(new Date().toISOString().split('T')[0]);
  const [calendarModalVisible, setCalendarModalVisible] = useState(false);
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  // Validation and Error states
  const [errorName, setErrorName] = useState('');
  const [errorDate, setErrorDate] = useState('');
  const [generalError, setGeneralError] = useState('');

  const [showInfo, setShowInfo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  // Filter out any plants that do not support either Hidroponik or Microgreen
  const validPlants = PLANT_TYPES.filter(p =>
    p.recommendedMethods.includes('hidroponik') || p.recommendedMethods.includes('microgreen')
  );

  // Cluster/group filtered plants depending on active method tab
  const filteredPlants = validPlants.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeTab === 'semua') return matchesSearch;
    return matchesSearch && p.recommendedMethods.includes(activeTab);
  });

  const handleSelectPlant = (plant: PlantType, fromTab: 'semua' | 'hidroponik' | 'microgreen') => {
    setSelectedPlantType(plant);
    setStep(2);
    setName('');
    // ✅ Kunci metode berdasarkan tab asal klik:
    // - Tab Hidroponik → hidroponik
    // - Tab Microgreen → microgreen
    // - Tab Semua → ambil metode pertama yang direkomendasikan tanaman
    if (fromTab === 'hidroponik') {
      setMethodId('hidroponik');
    } else if (fromTab === 'microgreen') {
      setMethodId('microgreen');
    } else {
      setMethodId(plant.recommendedMethods.includes('hidroponik') ? 'hidroponik' : 'microgreen');
    }
  };

  const handleGoBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/dashboard');
  };

  const handleDateInputChange = (text: string) => {
    setPlantedDateInput(text);
    const reg = /^\d{4}-\d{2}-\d{2}$/;
    if (reg.test(text)) {
      const parsed = Date.parse(text);
      if (!isNaN(parsed)) {
        setPlantedDate(text);
      }
    }
  };

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1, 1));
  };

  const calendarYear = currentCalendarDate.getFullYear();
  const calendarMonth = currentCalendarDate.getMonth();
  const daysInMonth = getDaysInMonth(calendarYear, calendarMonth);
  const firstDayOffset = getFirstDayOfMonth(calendarYear, calendarMonth);

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const calendarDays = [];
  for (let i = 0; i < firstDayOffset; i++) {
    calendarDays.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(new Date(calendarYear, calendarMonth, d));
  }

  const handleSave = async () => {
    // Reset errors
    setErrorName('');
    setErrorDate('');
    setGeneralError('');

    let hasError = false;

    if (!name.trim()) {
      setErrorName('Nama tanaman harus diisi');
      hasError = true;
    }
    if (!selectedPlantType) {
      setGeneralError('Silakan pilih jenis tanaman terlebih dahulu');
      hasError = true;
    }
    // methodId selalu di-set otomatis dari tab galeri, tidak perlu divalidasi manual
    
    // Validate date format
    const reg = /^\d{4}-\d{2}-\d{2}$/;
    if (!plantedDateInput.trim()) {
      setErrorDate('Tanggal mulai menanam harus diisi');
      hasError = true;
    } else if (!reg.test(plantedDateInput.trim())) {
      setErrorDate('Format tanggal salah. Gunakan YYYY-MM-DD (Contoh: 2026-05-22)');
      hasError = true;
    } else {
      const parsed = Date.parse(plantedDateInput.trim());
      if (isNaN(parsed)) {
        setErrorDate('Tanggal yang Anda masukkan tidak valid');
        hasError = true;
      }
    }

    if (hasError) return;
    if (saving) return;

    setSaving(true);
    try {
      await addPlant({ 
        name: name.trim(), 
        typeId: selectedPlantType.id, 
        methodId, 
        plantedDate: plantedDateInput.trim(), 
        notes: '' 
      });
      setSuccessModalVisible(true);
      setTimeout(() => {
        setSuccessModalVisible(false);
        handleGoBack();
      }, 1500);
    } catch (error: any) {
      setGeneralError(error?.message || 'Gagal menyimpan tanaman. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  // ── STEP 1: GALLERY ──────────────────────────────────────────────────────
  if (step === 1) {
    return (
      <SafeAreaView style={styles.container}>
        {/* Decorative Background Shapes */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />

        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="#334145" />
          </TouchableOpacity>
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>Galeri Tanaman</Text>
          <Text style={styles.subtitle}>Tanaman apa yang mau kamu rawat?</Text>
        </View>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Cari tanaman"
            placeholderTextColor="#8A9A92"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Ionicons name="search" size={20} color="#8A9A92" style={styles.searchIcon} />
        </View>

        {/* Cluster Tabs */}
        <View style={styles.clusterTabs}>
          <TouchableOpacity
            style={[styles.clusterTabBtn, activeTab === 'semua' && styles.clusterTabBtnActive]}
            onPress={() => setActiveTab('semua')}
          >
            <Text style={[styles.clusterTabText, activeTab === 'semua' && styles.clusterTabTextActive]}>Semua</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.clusterTabBtn, activeTab === 'hidroponik' && styles.clusterTabBtnActive]}
            onPress={() => setActiveTab('hidroponik')}
          >
            <Text style={[styles.clusterTabText, activeTab === 'hidroponik' && styles.clusterTabTextActive]}>💧 Hidroponik</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.clusterTabBtn, activeTab === 'microgreen' && styles.clusterTabBtnActive]}
            onPress={() => setActiveTab('microgreen')}
          >
            <Text style={[styles.clusterTabText, activeTab === 'microgreen' && styles.clusterTabTextActive]}>🌱 Microgreen</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.galleryGrid} showsVerticalScrollIndicator={false}>
          {filteredPlants.map((plant) => (
            <TouchableOpacity key={plant.id} style={styles.plantCard} onPress={() => handleSelectPlant(plant, activeTab)}>
              <Image
                source={{ uri: plant.image || 'https://images.unsplash.com/photo-1599388398495-2bd076fa4d5d?w=500' }}
                style={styles.plantImage}
                resizeMode="cover"
              />
              {plant.difficulty === 'Mudah' && (
                <View style={styles.badgeMudah}>
                  <Text style={styles.badgeMudahText}>🟢 Mudah</Text>
                </View>
              )}
              <View style={styles.plantCardTextArea}>
                <Text style={styles.plantCardName} numberOfLines={2}>{plant.name}</Text>
                <Text style={styles.plantCardMethod} numberOfLines={1}>
                  {plant.recommendedMethods.includes('hidroponik') && plant.recommendedMethods.includes('microgreen')
                    ? '💧 Hidroponik  🌱 Microgreen'
                    : plant.recommendedMethods.includes('hidroponik')
                    ? '💧 Hidroponik'
                    : '🌱 Microgreen'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
          {filteredPlants.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Tidak ada tanaman yang cocok ditemukan</Text>
            </View>
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── STEP 2: FORM ─────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* Decorative Background Shapes */}
      <View style={styles.decorCircle1} />
      <View style={styles.decorCircle2} />

      <View style={styles.headerCentered}>
        <TouchableOpacity onPress={() => { setStep(1); setSelectedPlantType(null); }} style={styles.backButtonAbsolute}>
          <Ionicons name="chevron-back" size={24} color="#334145" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{selectedPlantType?.name}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.formContent} showsVerticalScrollIndicator={false}>
        <Image
          source={{ uri: selectedPlantType?.image || 'https://images.unsplash.com/photo-1599388398495-2bd076fa4d5d?w=500' }}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/* Dynamic Plant-Specific Guide Hint */}
        <TouchableOpacity 
          style={styles.guideHint} 
          onPress={() => router.push({
            pathname: '/(tabs)/guide',
            params: { method: methodId, plant: selectedPlantType?.id }
          })}
        >
          <Ionicons name="book-outline" size={16} color="#587C71" />
          <Text style={styles.guideHintText}>
            Panduan menanam {selectedPlantType?.name} ({methodId === 'hidroponik' ? 'Hidroponik' : 'Microgreen'}) →
          </Text>
        </TouchableOpacity>

        {generalError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#E05C5C" />
            <Text style={styles.errorBannerText}>{generalError}</Text>
          </View>
        ) : null}

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Nama tanaman</Text>
          <TextInput
            style={[styles.textInput, errorName ? styles.textInputError : null]}
            placeholder="Ketik nama tanamanmu disini"
            placeholderTextColor="#A0A0A0"
            value={name}
            onChangeText={(val) => {
              setName(val);
              if (val.trim()) setErrorName('');
            }}
          />
          {errorName ? <Text style={styles.inlineErrorText}>{errorName}</Text> : null}
        </View>

        {/* Metode Tanam — Read-only badge, dikunci dari tab galeri */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Metode tanam</Text>
          <View style={styles.methodLockedBadge}>
            <Ionicons
              name={methodId === 'hidroponik' ? 'water' : 'leaf'}
              size={18}
              color={methodId === 'hidroponik' ? '#2B7FD4' : '#52B788'}
            />
            <Text style={[styles.methodLockedText, { color: methodId === 'hidroponik' ? '#2B7FD4' : '#52B788', flex: 1 }]}>
              {methodId === 'hidroponik' ? '💧 Hidroponik' : '🌱 Microgreen'}
            </Text>
            <Ionicons name="lock-closed" size={13} color="#8A9A92" />
          </View>
          <Text style={styles.methodLockedHint}>Metode ditentukan dari pilihan galeri</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Tanggal mulai menanam</Text>
          <View style={[styles.dateInputWrapper, errorDate ? styles.dateInputWrapperError : null]}>
            <TextInput
              style={styles.dateTextInput}
              value={plantedDateInput}
              onChangeText={handleDateInputChange}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#8A9A92"
            />
            <TouchableOpacity
              style={styles.calendarTriggerBtn}
              onPress={() => setCalendarModalVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="calendar-outline" size={20} color="#587C71" />
            </TouchableOpacity>
          </View>
          {errorDate ? <Text style={styles.inlineErrorText}>{errorDate}</Text> : null}
          <Text style={styles.inputHelpText}>Format: TAHUN-BULAN-HARI (Contoh: 2026-05-22)</Text>
        </View>

        <TouchableOpacity style={[styles.submitButton, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
          <Text style={styles.submitButtonText}>{saving ? 'Menyimpan...' : 'Mulai pantau'}</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showInfo} transparent={true} animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowInfo(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalColumns}>
              <View style={styles.modalCol}>
                <Text style={styles.modalColTitle}>Hidroponik</Text>
                <Text style={styles.modalListText}>• Butuh ruang lebih besar</Text>
                <Text style={styles.modalListText}>• Bisa dipanen berkali-kali</Text>
                <Text style={styles.modalListText}>• Tingkat kesulitan : sedang</Text>
                <Text style={styles.modalListText}>• Waktu panen : 2-4 minggu</Text>
              </View>
              <View style={styles.modalDivider} />
              <View style={styles.modalCol}>
                <Text style={styles.modalColTitle}>Microgreen</Text>
                <Text style={styles.modalListText}>• Ruang kecil sudah cukup</Text>
                <Text style={styles.modalListText}>• Sekali panen</Text>
                <Text style={styles.modalListText}>• Tingkat kesulitan : mudah</Text>
                <Text style={styles.modalListText}>• Waktu panen : 7 hari</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Calendar Modal */}
      <Modal visible={calendarModalVisible} transparent={true} animationType="fade">
        <View style={styles.calendarModalOverlay}>
          <View style={styles.calendarModalContent}>
            {/* Header: Month & Year Selector */}
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={handlePrevMonth} style={styles.calendarArrowBtn}>
                <Ionicons name="chevron-back" size={20} color="#587C71" />
              </TouchableOpacity>
              <Text style={styles.calendarMonthText}>
                {monthNames[calendarMonth]} {calendarYear}
              </Text>
              <TouchableOpacity onPress={handleNextMonth} style={styles.calendarArrowBtn}>
                <Ionicons name="chevron-forward" size={20} color="#587C71" />
              </TouchableOpacity>
            </View>

            {/* Weekdays Row */}
            <View style={styles.weekdaysRow}>
              {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day, idx) => (
                <Text key={idx} style={styles.weekdayText}>{day}</Text>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.calendarGrid}>
              {calendarDays.map((dateVal, index) => {
                if (dateVal === null) {
                  return <View key={`empty-${index}`} style={styles.calendarDayCellEmpty} />;
                }
                const formattedDate = `${dateVal.getFullYear()}-${(dateVal.getMonth() + 1).toString().padStart(2, '0')}-${dateVal.getDate().toString().padStart(2, '0')}`;
                const isSelected = formattedDate === plantedDate;
                const dateNum = dateVal.getDate();

                return (
                  <TouchableOpacity
                    key={`day-${index}`}
                    style={[styles.calendarDayCell, isSelected && styles.calendarDayCellActive]}
                    onPress={() => {
                      setPlantedDateInput(formattedDate);
                      setPlantedDate(formattedDate);
                      setCalendarModalVisible(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.calendarDayText, isSelected && styles.calendarDayTextActive]}>
                      {dateNum}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Close/Back Button */}
            <TouchableOpacity 
              style={styles.calendarCloseBtn}
              onPress={() => setCalendarModalVisible(false)}
            >
              <Text style={styles.calendarCloseBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal visible={successModalVisible} transparent={true} animationType="fade">
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalContent}>
            <View style={styles.successIconWrapper}>
              <Ionicons name="checkmark-circle" size={56} color="#FFFFFF" />
            </View>
            <Text style={styles.successModalTitle}>Berhasil! 🎉</Text>
            <Text style={styles.successModalText}>Tanaman "{name}" berhasil ditambahkan ke daftar pantauanmu.</Text>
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
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, zIndex: 1 },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  titleContainer: { paddingHorizontal: 24, marginBottom: 20 },
  mainTitle: { fontSize: 24, fontWeight: '700', color: '#1A1D1E', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#8A9A92' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 24, marginBottom: 24, height: 44 },
  searchInput: { flex: 1, borderWidth: 1, borderColor: '#DCE3E0', borderRadius: 22, paddingHorizontal: 16, paddingRight: 40, height: '100%', color: '#334145', backgroundColor: '#FFFFFF' },
  searchIcon: { position: 'absolute', right: 16 },
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, justifyContent: 'space-between' },
  plantCard: { width: '46%', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 12, marginBottom: 16, borderWidth: 1.5, borderColor: '#CADCD0', alignItems: 'center', marginHorizontal: '2%', shadowColor: '#587C71', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  plantImage: { width: '100%', height: 100, borderRadius: 16, marginBottom: 8 },
  plantCardTextArea: { width: '100%', alignItems: 'center' },
  plantCardName: { fontSize: 14, fontWeight: '600', color: '#334145', marginBottom: 2, textAlign: 'center', flexShrink: 1, width: '100%' },
  plantCardMethod: { fontSize: 10, color: '#8A9A92', textAlign: 'center', width: '100%', flexShrink: 1 },
  badgeMudah: { position: 'absolute', top: 20, left: 8, backgroundColor: '#E8EFE3', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 10, borderWidth: 1, borderColor: '#587C71' },
  badgeMudahText: { fontSize: 9, color: '#587C71', fontWeight: '700' },
  headerCentered: { height: 56, justifyContent: 'center', alignItems: 'center' },
  backButtonAbsolute: { position: 'absolute', left: 20, top: 16, zIndex: 10 },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#334145' },
  formContent: { padding: 24 },
  heroImage: { width: '100%', height: 160, borderRadius: 24, marginBottom: 16 },
  guideHint: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8EFE3', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 24, gap: 8 },
  guideHintText: { fontSize: 13, color: '#587C71', fontWeight: '500', flex: 1 },
  inputGroup: { marginBottom: 24 },
  inputLabel: { fontSize: 14, color: '#334145', marginBottom: 8, fontWeight: '500' },
  textInput: { borderWidth: 1.5, borderColor: '#CADCD0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: '#334145', backgroundColor: '#FFFFFF', fontSize: 14 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoIconBtn: { marginLeft: 6, padding: 2 },
  methodRow: { flexDirection: 'row', gap: 12 },
  methodPill: { flex: 1, borderWidth: 1.5, borderColor: '#CADCD0', borderRadius: 24, paddingVertical: 12, alignItems: 'center', backgroundColor: '#FFFFFF' },
  methodPillActive: { borderColor: '#587C71', backgroundColor: '#E8EFE3', borderWidth: 2 },
  methodPillText: { color: '#8A9A92', fontSize: 14, fontWeight: '500' },
  methodPillTextActive: { color: '#587C71', fontWeight: '600' },
  // Locked method badge styles
  methodLockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F0F7FF',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  methodLockedText: {
    fontSize: 15,
    fontWeight: '700',
  },
  methodLockedHint: {
    fontSize: 11,
    color: '#8A9A92',
    marginTop: 6,
    marginLeft: 4,
  },
  submitButton: { backgroundColor: '#587C71', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  submitButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#FFFFFF', width: '85%', borderRadius: 24, padding: 24, borderWidth: 1.5, borderColor: '#587C71' },
  modalColumns: { flexDirection: 'row' },
  modalCol: { flex: 1 },
  modalColTitle: { fontSize: 14, fontWeight: '700', color: '#334145', marginBottom: 12 },
  modalListText: { fontSize: 10, color: '#334145', marginBottom: 6, lineHeight: 14 },
  modalDivider: { width: 1, backgroundColor: '#CADCD0', marginHorizontal: 12 },

  // Cluster Tabs Style
  clusterTabs: { flexDirection: 'row', paddingHorizontal: 24, gap: 8, marginBottom: 16 },
  clusterTabBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#CADCD0' },
  clusterTabBtnActive: { backgroundColor: '#587C71', borderColor: '#587C71' },
  clusterTabText: { fontSize: 13, color: '#8A9A92', fontWeight: '600' },
  clusterTabTextActive: { color: '#FFFFFF' },

  // Empty State Style
  emptyContainer: { flex: 1, width: '100%', paddingVertical: 40, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 14, color: '#8A9A92', textAlign: 'center' },

  // Premium Calendar & Date Input Styles
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    borderRadius: 16,
    paddingRight: 6,
  },
  dateTextInput: {
    flex: 1,
    height: 52,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#334145',
    fontWeight: '600',
  },
  calendarTriggerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F0F5F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputHelpText: {
    fontSize: 11,
    color: '#8A9A92',
    marginTop: 6,
    marginLeft: 4,
  },
  calendarModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  calendarModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EBF0EC',
    paddingBottom: 12,
  },
  calendarArrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F5F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarMonthText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#587C71',
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekdayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#8A9A92',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  calendarDayCell: {
    width: '14.28%',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    marginBottom: 4,
  },
  calendarDayCellEmpty: {
    width: '14.28%',
    height: 40,
  },
  calendarDayCellActive: {
    backgroundColor: '#587C71',
  },
  calendarDayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334145',
  },
  calendarDayTextActive: {
    color: '#FFFFFF',
  },
  calendarCloseBtn: {
    backgroundColor: '#F0F5F2',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  calendarCloseBtnText: {
    color: '#587C71',
    fontSize: 14,
    fontWeight: '700',
  },
  
  // Premium Error Styles
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEB',
    borderWidth: 1,
    borderColor: '#FFC2C2',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    gap: 8,
  },
  errorBannerText: {
    color: '#D32F2F',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  textInputError: {
    borderColor: '#FF8A8A',
    backgroundColor: '#FFF8F8',
  },
  dateInputWrapperError: {
    borderColor: '#FF8A8A',
    backgroundColor: '#FFF8F8',
  },
  inlineErrorText: {
    color: '#D32F2F',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    marginLeft: 4,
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
