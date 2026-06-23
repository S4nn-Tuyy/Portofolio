import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { usePlants } from '../../context/PlantContext';
import * as ImagePicker from 'expo-image-picker';
import { uploadImageToSupabase } from '../../utils/plantHelpers';

export default function HarvestScreen() {
  const router = useRouter();
  const { plantId } = useLocalSearchParams();
  const { getPlant, updatePlant } = usePlants();
  
  const plant = getPlant(plantId as string);
  
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalBody, setModalBody] = useState('');
  const [modalType, setModalType] = useState<'info' | 'success' | 'warning'>('info');
  const [onConfirm, setOnConfirm] = useState<(() => void) | null>(null);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setModalTitle('Izin Ditolak ⚠️');
      setModalBody('Maaf, kami butuh izin akses galeri untuk mengunggah foto. Aktifkan di Pengaturan > Aplikasi > PASITA > Izin.');
      setModalType('warning');
      setOnConfirm(null);
      setModalVisible(true);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'] as any,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleHarvest = async () => {
    if (!weight) {
      setModalTitle('Oops! ⚠️');
      setModalBody('Masukkan berat hasil panenmu terlebih dahulu.');
      setModalType('warning');
      setOnConfirm(null);
      setModalVisible(true);
      return;
    }

    try {
      // Upload foto panen ke Supabase Storage (jika ada)
      let harvestPhotoUrl: string | undefined = undefined;
      if (imageUri) {
        const uploadedUrl = await uploadImageToSupabase(imageUri);
        harvestPhotoUrl = uploadedUrl ?? undefined;
      }

      await updatePlant(plantId as string, {
        status: 'harvested',
        harvestWeight: parseFloat(weight),
        harvestDate: new Date().toISOString(),
        ...(harvestPhotoUrl ? { photoUri: harvestPhotoUrl } : {}),
      });

      setModalTitle('Selamat! 🎉');
      setModalBody('Hasil panen berhasil disimpan. Tanamanmu sekarang dipindahkan ke Gudang Panen.');
      setModalType('success');
      setOnConfirm(() => () => router.replace('/(tabs)/dashboard'));
      setModalVisible(true);
    } catch (error) {
      setModalTitle('Error ⚠️');
      setModalBody('Gagal menyimpan data panen.');
      setModalType('warning');
      setOnConfirm(null);
      setModalVisible(true);
    }
  };

  if (!plant) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1A1D1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Panen {plant.name}</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.celebrationCard}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>Selamat!</Text>
          <Text style={styles.subtitle}>
            Kerja kerasmu merawat {plant.name} akhirnya membuahkan hasil.
          </Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Berat Panen (Gram)</Text>
          <TextInput 
            style={styles.input}
            placeholder="Contoh: 250"
            keyboardType="numeric"
            value={weight}
            onChangeText={setWeight}
            placeholderTextColor="#8A9A92"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Kesan / Catatan (Opsional)</Text>
          <TextInput 
            style={[styles.input, styles.textArea]}
            placeholder="Bagaimana rasanya panen pertamamu?"
            multiline
            numberOfLines={3}
            value={notes}
            onChangeText={setNotes}
            placeholderTextColor="#8A9A92"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Foto Hasil Panen (Opsional)</Text>
          <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={32} color="#8A9A92" />
                <Text style={styles.imagePlaceholderText}>Unggah Foto</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleHarvest}>
          <Text style={styles.submitBtnText}>Simpan ke Gudang Panen</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Dynamic Reusable Custom Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons 
                name={
                  modalType === 'success' ? 'checkmark-circle' : 'warning-outline'
                } 
                size={28} 
                color={
                  modalType === 'success' ? '#4CAF50' : '#FF9800'
                } 
              />
              <Text style={[
                styles.modalHeaderTitle,
                modalType === 'success' && { color: '#4CAF50' },
                modalType === 'warning' && { color: '#FF9800' }
              ]}>
                {modalTitle}
              </Text>
            </View>
            
            <Text style={styles.modalDescription}>{modalBody}</Text>
            
            <View style={styles.modalButtonsRow}>
              {onConfirm ? (
                <TouchableOpacity 
                  style={styles.modalSingleBtn} 
                  onPress={() => {
                    setModalVisible(false);
                    onConfirm();
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalSingleBtnText}>Selesai</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={styles.modalSingleBtn} 
                  onPress={() => setModalVisible(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalSingleBtnText}>Mengerti</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: '#DCE3D4', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1A1D1E' },
  content: { padding: 24 },
  celebrationCard: { backgroundColor: '#FFF9E6', borderRadius: 24, padding: 32, alignItems: 'center', marginBottom: 32, borderWidth: 1.5, borderColor: '#FFE4A0' },
  emoji: { fontSize: 64, marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: '#B37D00', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#D49A1C', textAlign: 'center', lineHeight: 22 },
  formGroup: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: '#334145', marginBottom: 8 },
  input: { borderWidth: 1.5, borderColor: '#EBF0EC', borderRadius: 16, padding: 16, fontSize: 16, color: '#1A1D1E', backgroundColor: '#FAFAFA' },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  imagePicker: { borderWidth: 1.5, borderColor: '#EBF0EC', borderStyle: 'dashed', borderRadius: 16, overflow: 'hidden', backgroundColor: '#FAFAFA' },
  imagePlaceholder: { padding: 32, alignItems: 'center', justifyContent: 'center' },
  imagePlaceholderText: { marginTop: 8, color: '#8A9A92', fontWeight: '500' },
  previewImage: { width: '100%', height: 200 },
  submitBtn: { backgroundColor: '#F2994A', borderRadius: 24, padding: 16, alignItems: 'center', marginTop: 16, shadowColor: '#F2994A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },

  // Premium Internal Modal Styles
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
    gap: 12,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EBF0EC',
    paddingBottom: 12,
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#587C71',
    flex: 1,
  },
  modalDescription: {
    fontSize: 14,
    color: '#334145',
    lineHeight: 22,
    marginBottom: 24,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalSingleBtn: {
    backgroundColor: '#587C71',
    width: '100%',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSingleBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
