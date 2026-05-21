import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image, Modal, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlants } from '../../context/PlantContext';
import { PLANT_TYPES, HYDROPONIC_METHODS, PlantType } from '../../constants/hydroponics';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PlantsScreen() {
  const { addPlant } = usePlants();
  const router = useRouter();
  
  // State for flow control
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedPlantType, setSelectedPlantType] = useState<PlantType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [methodId, setMethodId] = useState('');
  const [plantedDate, setPlantedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Modal state
  const [showInfo, setShowInfo] = useState(false);

  const filteredPlants = PLANT_TYPES.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectPlant = (plant: PlantType) => {
    setSelectedPlantType(plant);
    setStep(2);
    setName(''); 
    setMethodId(plant.recommendedMethods.includes('hidroponik') ? 'hidroponik' : '');
  };

  const handleBackToGallery = () => {
    setStep(1);
    setSelectedPlantType(null);
  };

  const handleGoBack = () => {
    // If they are on step 1, there's no back, they are in the tab.
    // If they press back on step 1, maybe switch to dashboard tab
    router.replace('/(tabs)/dashboard');
  };

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Nama tanaman harus diisi'); return; }
    if (!selectedPlantType) { Alert.alert('Error', 'Pilih jenis tanaman'); return; }
    if (!methodId) { Alert.alert('Error', 'Pilih metode tanam'); return; }

    try {
      await addPlant({ 
        name: name.trim(), 
        typeId: selectedPlantType.id, 
        methodId, 
        plantedDate, 
        notes: '' 
      });
      // After saving, go to the monitor tab or dashboard
      router.replace('/(tabs)/monitor');
      // Reset state for next time they come to this tab
      setStep(1);
      setSelectedPlantType(null);
      setName('');
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan tanaman');
    }
  };

  if (step === 1) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          {/* Hide back button in Tab layout, it's a top-level page now */}
          <View style={{ height: 24, marginTop: 16 }} />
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

        <ScrollView contentContainerStyle={styles.galleryGrid} showsVerticalScrollIndicator={false}>
          {filteredPlants.map((plant) => (
            <TouchableOpacity 
              key={plant.id} 
              style={styles.plantCard}
              onPress={() => handleSelectPlant(plant)}
            >
              <Image 
                source={{ uri: plant.image || 'https://images.unsplash.com/photo-1599388398495-2bd076fa4d5d?w=500' }} 
                style={styles.plantImage} 
                resizeMode="cover"
              />
              <Text style={styles.plantCardName}>{plant.name}</Text>
            </TouchableOpacity>
          ))}
          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // STEP 2: Detail Form
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerCentered}>
        <TouchableOpacity onPress={handleBackToGallery} style={styles.backButtonAbsolute}>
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

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Nama tanaman</Text>
          <TextInput 
            style={styles.textInput}
            placeholder="Ketik nama tanamanmu disini"
            placeholderTextColor="#A0A0A0"
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>Metode tanam</Text>
            <TouchableOpacity onPress={() => setShowInfo(true)} style={styles.infoIconBtn}>
              <Ionicons name="information-circle-outline" size={18} color="#8A9A92" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.methodRow}>
            <TouchableOpacity 
              style={[styles.methodPill, methodId === 'hidroponik' && styles.methodPillActive]}
              onPress={() => setMethodId('hidroponik')}
            >
              <Text style={[styles.methodPillText, methodId === 'hidroponik' && styles.methodPillTextActive]}>
                Hidroponik
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.methodPill, methodId === 'microgreen' && styles.methodPillActive]}
              onPress={() => setMethodId('microgreen')}
            >
              <Text style={[styles.methodPillText, methodId === 'microgreen' && styles.methodPillTextActive]}>
                Microgreen
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Tanggal mulai menanam</Text>
          <TextInput 
            style={styles.textInput}
            placeholder="Masukkan tanggal mulai (YYYY-MM-DD)"
            placeholderTextColor="#A0A0A0"
            value={plantedDate}
            onChangeText={setPlantedDate}
          />
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSave}>
          <Text style={styles.submitButtonText}>Mulai pantau</Text>
        </TouchableOpacity>
        
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Info Modal */}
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
                <Text style={styles.modalListText}>• Ukuran tanaman lebih besar</Text>
              </View>
              <View style={styles.modalDivider} />
              <View style={styles.modalCol}>
                <Text style={styles.modalColTitle}>Microgreen</Text>
                <Text style={styles.modalListText}>• Ruang kecil sudah cukup</Text>
                <Text style={styles.modalListText}>• Sekali panen</Text>
                <Text style={styles.modalListText}>• Tingkat kesulitan : mudah</Text>
                <Text style={styles.modalListText}>• Waktu panen : 7 hari</Text>
                <Text style={styles.modalListText}>• Ukuran tanaman kecil</Text>
              </View>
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  titleContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1D1E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8A9A92',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 24,
    height: 44,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DCE3E0',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingRight: 40,
    height: '100%',
    color: '#334145',
    backgroundColor: '#FFFFFF',
  },
  searchIcon: {
    position: 'absolute',
    right: 16,
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  plantCard: {
    width: '46%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EBF0EC',
    alignItems: 'center',
    marginHorizontal: '2%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  plantImage: {
    width: '100%',
    height: 100,
    borderRadius: 16,
    marginBottom: 12,
  },
  plantCardName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334145',
    marginBottom: 4,
  },
  
  // Step 2 Styles
  headerCentered: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  backButtonAbsolute: {
    position: 'absolute',
    left: 20,
    top: 16,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334145',
  },
  formContent: {
    padding: 24,
  },
  heroImage: {
    width: '100%',
    height: 160,
    borderRadius: 24,
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    color: '#334145',
    marginBottom: 8,
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#DCE3E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#334145',
    backgroundColor: '#FFFFFF',
    fontSize: 14,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoIconBtn: {
    marginLeft: 6,
    padding: 2,
  },
  methodRow: {
    flexDirection: 'row',
    gap: 12,
  },
  methodPill: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DCE3E0',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  methodPillActive: {
    borderColor: '#A4B8A9',
    backgroundColor: '#E8EFE3',
  },
  methodPillText: {
    color: '#8A9A92',
    fontSize: 14,
    fontWeight: '500',
  },
  methodPillTextActive: {
    color: '#587C71',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#86B5C9',
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    width: '85%',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334145',
  },
  modalColumns: {
    flexDirection: 'row',
  },
  modalCol: {
    flex: 1,
  },
  modalColTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334145',
    marginBottom: 12,
  },
  modalListText: {
    fontSize: 10,
    color: '#334145',
    marginBottom: 6,
    lineHeight: 14,
  },
  modalDivider: {
    width: 1,
    backgroundColor: '#DCE3E0',
    marginHorizontal: 12,
  }
});
