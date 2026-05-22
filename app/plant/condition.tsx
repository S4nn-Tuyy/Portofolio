import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Image, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { usePlants } from '../../context/PlantContext';
import { COLORS, LEAF_CONDITIONS, GENERAL_CONDITIONS } from '../../constants/hydroponics';
import { simulateAIAnalysis, determineStatus, analyzeLeafImage, AIAnalysisResult } from '../../utils/plantHelpers';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ConditionScreen() {
  const { plantId } = useLocalSearchParams<{ plantId: string }>();
  const { getPlant, addCondition, updatePlant } = usePlants();
  const router = useRouter();
  const plant = getPlant(plantId || '');

  const [height, setHeight] = useState('');
  const [leafColor, setLeafColor] = useState('');
  const [generalCondition, setGeneralCondition] = useState('');
  const [notes, setNotes] = useState('');
  
  // AI State
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!plant) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Tanaman tidak ditemukan</Text>
      </View>
    );
  }

  const handleScanLeaf = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Maaf, kami butuh izin akses galeri untuk menganalisis daun.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0].uri) {
        setImageUri(result.assets[0].uri);
        setIsAnalyzing(true);
        setAiResult(null);

        // Analisis AI Gemini
        const analysisResult = await analyzeLeafImage(result.assets[0].uri, result.assets[0].base64, plant.name);
        
        setIsAnalyzing(false);
        setAiResult(analysisResult.analysis);
        
        // Auto-fill form
        setLeafColor(analysisResult.leafColorId);
        setGeneralCondition(analysisResult.generalConditionId);
      }
    } catch (error) {
      console.error(error);
      setIsAnalyzing(false);
      Alert.alert('Error', 'Gagal memuat gambar');
    }
  };

  const handleSave = async () => {
    if (!leafColor) { Alert.alert('Error', 'Pilih warna daun'); return; }
    if (!generalCondition) { Alert.alert('Error', 'Pilih kondisi umum'); return; }

    try {
      setIsSaving(true);
      const aiAnalysis = aiResult || simulateAIAnalysis(leafColor, generalCondition);
      const newStatus = determineStatus(leafColor, generalCondition);

      await addCondition(plantId!, {
        height: height ? parseFloat(height) : undefined,
        leafColor,
        generalCondition,
        notes,
        aiAnalysis,
        photoUri: imageUri || undefined,
      });
      await updatePlant(plantId!, { status: newStatus });

      if (Platform.OS === 'web') {
        alert(`✅ Data Tersimpan\n\nStatus tanaman: ${newStatus.toUpperCase()}\n\n${aiAnalysis.condition}`);
        router.back();
      } else {
        Alert.alert(
          '✅ Data Tersimpan',
          `Status tanaman: ${newStatus.toUpperCase()}\n\n${aiAnalysis.condition}`,
          [{ text: 'OK', onPress: () => router.back() }]
        );
      }
    } catch (error) {
      console.error('Error saving condition:', error);
      if (Platform.OS === 'web') {
        alert('Gagal Menyimpan ⚠️\n\nTerjadi kesalahan koneksi saat menyimpan data ke database. Silakan coba lagi.');
      } else {
        Alert.alert(
          'Gagal Menyimpan ⚠️',
          'Terjadi kesalahan koneksi saat menyimpan data ke database. Silakan coba lagi.'
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIconBtn}>
          <Ionicons name="chevron-back" size={24} color="#334145" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Input Kondisi</Text>
        
        <View style={styles.headerRight}>
          <TouchableOpacity 
            onPress={() => router.push({ pathname: '/plant/history', params: { plantId: plant.id } })}
            style={styles.headerIconBtn}
          >
             <Ionicons name="document-text-outline" size={24} color="#334145" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Upload Box */}
        <TouchableOpacity 
          style={styles.uploadBox} 
          onPress={handleScanLeaf}
          disabled={isAnalyzing}
          activeOpacity={0.8}
        >
          {imageUri ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
              {isAnalyzing && (
                <View style={styles.analyzingOverlay}>
                  <ActivityIndicator size="large" color="#FFFFFF" />
                  <Text style={styles.analyzingText}>Menganalisis...</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Ionicons name="cloud-upload-outline" size={32} color="#587C71" style={{ marginBottom: 8 }} />
              <Text style={styles.uploadText}>Ambil Foto / Unggah Gambar Daun</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* 📸 Photo Tips for Amateurs */}
        {!imageUri && (
          <View style={styles.photoTipsCard}>
            <View style={styles.photoTipsHeader}>
              <Ionicons name="camera" size={16} color="#587C71" style={{ marginRight: 6 }} />
              <Text style={styles.photoTipsTitle}>Tips Foto Daun (Untuk Hasil AI Akurat):</Text>
            </View>
            <View style={styles.photoTipsBody}>
              <Text style={styles.photoTipsText}>1. 🔍 <Text style={{ fontWeight: '700' }}>Dekat & Jelas:</Text> Ambil foto daun secara dekat (close-up).</Text>
              <Text style={styles.photoTipsText}>2. 💡 <Text style={{ fontWeight: '700' }}>Pencahayaan Terang:</Text> Hindari bayangan gelap atau buram.</Text>
              <Text style={styles.photoTipsText}>3. 🎯 <Text style={{ fontWeight: '700' }}>Satu Fokus:</Text> Pastikan kamera fokus ke daun yang bermasalah.</Text>
            </View>
          </View>
        )}

        {/* AI Results nicely styled below the image if done */}
        {aiResult && !isAnalyzing && (
          <View style={styles.aiResultCard}>
            <View style={styles.aiResultHeader}>
              <Text style={styles.aiResultTitle}>Hasil Analisis AI</Text>
              <View style={styles.confidenceBadge}>
                <Text style={styles.confidenceText}>{(aiResult.confidence * 100).toFixed(0)}% Akurat</Text>
              </View>
            </View>
            <Text style={styles.aiConditionText}>{aiResult.condition}</Text>
            
            {aiResult.possibleCauses.length > 0 && (
              <View style={styles.aiBlock}>
                <Text style={styles.aiSubTitle}>Kemungkinan Penyebab:</Text>
                {aiResult.possibleCauses.map((cause, i) => (
                  <Text key={i} style={styles.aiListItem}>• {cause}</Text>
                ))}
              </View>
            )}

            {aiResult.recommendations.length > 0 && (
              <View style={styles.aiBlock}>
                <Text style={styles.aiSubTitle}>Rekomendasi Tindakan:</Text>
                {aiResult.recommendations.map((rec, i) => (
                  <Text key={i} style={styles.aiListItem}>✅ {rec}</Text>
                ))}
              </View>
            )}
          </View>
        )}

        <Text style={styles.sectionTitle}>Kondisi tambahan</Text>

        <View style={styles.row}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Tinggi tanaman (cm)</Text>
            <TextInput 
              style={styles.input} 
              value={height} 
              onChangeText={setHeight} 
              keyboardType="numeric" 
            />
          </View>
          <View style={styles.fieldHalf}>
            {/* Keeping spacing symmetrical if needed, but we use full width grid for colors below */}
          </View>
        </View>

        <Text style={styles.label}>Warna daun</Text>
        <View style={styles.optionsGrid}>
          {LEAF_CONDITIONS.map(lc => (
            <TouchableOpacity
              key={lc.id}
              style={[styles.pillOption, leafColor === lc.id && styles.pillOptionActive]}
              onPress={() => setLeafColor(lc.id)}
            >
              <Text style={[styles.pillLabel, leafColor === lc.id && styles.pillLabelActive]}>{lc.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { marginTop: 16 }]}>Kondisi umum</Text>
        <View style={styles.optionsGrid}>
          {GENERAL_CONDITIONS.map(gc => (
            <TouchableOpacity
              key={gc.id}
              style={[styles.pillOption, generalCondition === gc.id && styles.pillOptionActive]}
              onPress={() => setGeneralCondition(gc.id)}
            >
              <Text style={[styles.pillLabel, generalCondition === gc.id && styles.pillLabelActive]}>{gc.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { marginTop: 24 }]}>Catatan tambahan</Text>
        <TextInput 
          style={styles.textArea} 
          value={notes} 
          onChangeText={setNotes} 
          multiline 
          numberOfLines={4} 
        />

        <TouchableOpacity 
          style={[styles.submitBtn, isSaving && { opacity: 0.7 }]} 
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>Simpan Hasil</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 16, color: '#8A9A92' },
  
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
  
  uploadBox: {
    width: '100%',
    height: 160,
    backgroundColor: '#E8EFE3',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#A4B8A9',
    borderStyle: 'dashed',
    overflow: 'hidden',
    marginBottom: 24,
  },
  uploadPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadText: {
    color: '#587C71',
    fontWeight: '600',
    fontSize: 14,
  },
  imageContainer: {
    width: '100%',
    height: '100%',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(51, 65, 69, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingText: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginTop: 8,
  },
  
  aiResultCard: {
    backgroundColor: '#E8F2EF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#C5E6CE',
  },
  aiResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiResultTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334145',
  },
  confidenceBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#587C71',
  },
  aiConditionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334145',
    marginBottom: 12,
  },
  aiBlock: {
    marginTop: 8,
  },
  aiSubTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#587C71',
    marginBottom: 4,
  },
  aiListItem: {
    fontSize: 12,
    color: '#334145',
    lineHeight: 18,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334145',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  fieldHalf: {
    width: '48%',
  },
  label: {
    fontSize: 12,
    color: '#334145',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE3E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    color: '#334145',
  },
  
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pillOption: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE3E0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  pillOptionActive: {
    backgroundColor: '#E8EFE3',
    borderColor: '#A4B8A9',
  },
  pillLabel: {
    fontSize: 12,
    color: '#8A9A92',
    fontWeight: '500',
  },
  pillLabelActive: {
    color: '#587C71',
    fontWeight: '600',
  },
  
  textArea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE3E0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    color: '#334145',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  
  submitBtn: {
    backgroundColor: '#587C71',
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Photo Tips Card Style
  photoTipsCard: {
    backgroundColor: '#F0F5F2',
    borderWidth: 1,
    borderColor: '#DCE3D4',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  photoTipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  photoTipsTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334145',
  },
  photoTipsBody: {
    gap: 4,
  },
  photoTipsText: {
    fontSize: 11,
    color: '#6A7B73',
    lineHeight: 16,
  },
});
