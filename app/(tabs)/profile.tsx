import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, Modal, Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { usePlants } from '../../context/PlantContext';

type ExperienceLevel = 'beginner' | 'intermediate' | 'expert';

interface Profile {
  full_name: string;
  username: string;
  bio: string;
  location: string;
  experience_level: ExperienceLevel;
}

const EXPERIENCE_LEVELS: { id: ExperienceLevel; label: string; emoji: string; desc: string }[] = [
  { id: 'beginner', label: 'Pemula', emoji: '🌱', desc: 'Baru mulai berkebun' },
  { id: 'intermediate', label: 'Menengah', emoji: '🌿', desc: 'Sudah punya pengalaman' },
  { id: 'expert', label: 'Mahir', emoji: '🌳', desc: 'Petani berpengalaman' },
];

export default function ProfileScreen() {
  const { user } = useAuth();
  const { plants } = usePlants();
  const router = useRouter();

  const [profile, setProfile] = useState<Profile>({
    full_name: '',
    username: '',
    bio: '',
    location: '',
    experience_level: 'beginner',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState<Profile>(profile);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Stats
  const totalPlants = plants.length;
  const activePlants = plants.filter(p => p.status !== 'harvested').length;
  const harvestedPlants = plants.filter(p => p.status === 'harvested').length;

  // Ambil initial dari nama
  const getInitials = (name: string) => {
    if (!name) return user?.email?.[0]?.toUpperCase() || '?';
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  };

  const loadProfile = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, username, bio, location, experience_level')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading profile:', error);
      }

      if (data) {
        const loaded: Profile = {
          full_name: data.full_name || '',
          username: data.username || '',
          bio: data.bio || '',
          location: data.location || '',
          experience_level: (data.experience_level as ExperienceLevel) || 'beginner',
        };
        setProfile(loaded);
        setEditDraft(loaded);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const handleEdit = () => {
    setEditDraft({ ...profile });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditDraft({ ...profile });
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!user) return;
    if (!editDraft.full_name.trim()) {
      Alert.alert('Error', 'Nama lengkap tidak boleh kosong');
      return;
    }

    try {
      setSaving(true);
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          full_name: editDraft.full_name.trim(),
          username: editDraft.username.trim() || null,
          bio: editDraft.bio.trim() || null,
          location: editDraft.location.trim() || null,
          experience_level: editDraft.experience_level,
        }, { onConflict: 'id' });

      if (error) throw error;

      setProfile({ ...editDraft });
      setIsEditing(false);
    } catch (error: any) {
      Alert.alert('Gagal Menyimpan', error.message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.replace('/landing');
    } catch (error) {
      Alert.alert('Error', 'Gagal logout. Coba lagi.');
    }
  };

  const currentLevel = EXPERIENCE_LEVELS.find(l => l.id === (isEditing ? editDraft.experience_level : profile.experience_level));

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#587C71" />
          <Text style={styles.loadingText}>Memuat profil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* ── Hero Section ── */}
        <View style={styles.heroSection}>
          <View style={styles.heroDecor1} />
          <View style={styles.heroDecor2} />

          {/* Header Row */}
          <View style={styles.headerRow}>
            <Text style={styles.screenTitle}>Profil</Text>
            {!isEditing ? (
              <TouchableOpacity style={styles.editBtn} onPress={handleEdit}>
                <Ionicons name="pencil" size={16} color="#587C71" />
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.editActionRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                  <Text style={styles.cancelBtnText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                  {saving ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.saveBtnText}>Simpan</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Avatar */}
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{getInitials(profile.full_name)}</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeEmoji}>{currentLevel?.emoji}</Text>
            </View>
          </View>

          {/* Name & email */}
          <Text style={styles.profileName}>{profile.full_name || 'Nama belum diisi'}</Text>
          {profile.username ? (
            <Text style={styles.profileUsername}>@{profile.username}</Text>
          ) : null}
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalPlants}</Text>
            <Text style={styles.statLabel}>Total{'\n'}Tanaman</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Text style={[styles.statNumber, { color: '#52B788' }]}>{activePlants}</Text>
            <Text style={styles.statLabel}>Sedang{'\n'}Dipantau</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: '#E88C30' }]}>{harvestedPlants}</Text>
            <Text style={styles.statLabel}>Sudah{'\n'}Dipanen</Text>
          </View>
        </View>

        {/* ── Profile Fields ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Pribadi</Text>

          <ProfileField
            icon="person-outline"
            label="Nama Lengkap"
            value={isEditing ? editDraft.full_name : profile.full_name}
            placeholder="Masukkan nama lengkap"
            editable={isEditing}
            onChangeText={val => setEditDraft(d => ({ ...d, full_name: val }))}
          />

          <ProfileField
            icon="at-outline"
            label="Username"
            value={isEditing ? editDraft.username : profile.username}
            placeholder="Buat username unik"
            editable={isEditing}
            onChangeText={val => setEditDraft(d => ({ ...d, username: val }))}
          />

          <ProfileField
            icon="location-outline"
            label="Lokasi"
            value={isEditing ? editDraft.location : profile.location}
            placeholder="Kota / Daerah kamu"
            editable={isEditing}
            onChangeText={val => setEditDraft(d => ({ ...d, location: val }))}
          />

          <ProfileField
            icon="document-text-outline"
            label="Bio"
            value={isEditing ? editDraft.bio : profile.bio}
            placeholder="Ceritakan sedikit tentang dirimu..."
            editable={isEditing}
            multiline
            onChangeText={val => setEditDraft(d => ({ ...d, bio: val }))}
          />
        </View>

        {/* ── Experience Level ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Level Pengalaman</Text>
          <TouchableOpacity
            style={[styles.levelSelector, !isEditing && styles.levelSelectorDisabled]}
            onPress={() => isEditing && setShowLevelModal(true)}
            activeOpacity={isEditing ? 0.7 : 1}
          >
            <Text style={styles.levelEmoji}>{currentLevel?.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.levelLabel}>{currentLevel?.label}</Text>
              <Text style={styles.levelDesc}>{currentLevel?.desc}</Text>
            </View>
            {isEditing && <Ionicons name="chevron-forward" size={18} color="#8A9A92" />}
          </TouchableOpacity>
        </View>

        {/* ── Logout ── */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutBtn} onPress={() => setShowLogoutConfirm(true)}>
            <Ionicons name="log-out-outline" size={20} color="#E05C5C" />
            <Text style={styles.logoutText}>Keluar dari Akun</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Level Picker Modal */}
      <Modal visible={showLevelModal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowLevelModal(false)}>
          <View style={styles.levelModal}>
            <View style={styles.levelModalHandle} />
            <Text style={styles.levelModalTitle}>Pilih Level Pengalaman</Text>
            {EXPERIENCE_LEVELS.map(level => (
              <TouchableOpacity
                key={level.id}
                style={[
                  styles.levelOption,
                  editDraft.experience_level === level.id && styles.levelOptionActive,
                ]}
                onPress={() => {
                  setEditDraft(d => ({ ...d, experience_level: level.id }));
                  setShowLevelModal(false);
                }}
              >
                <Text style={styles.levelOptionEmoji}>{level.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.levelOptionLabel, editDraft.experience_level === level.id && { color: '#587C71' }]}>
                    {level.label}
                  </Text>
                  <Text style={styles.levelOptionDesc}>{level.desc}</Text>
                </View>
                {editDraft.experience_level === level.id && (
                  <Ionicons name="checkmark-circle" size={22} color="#587C71" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Logout Confirm Modal */}
      <Modal visible={showLogoutConfirm} transparent animationType="fade">
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmModal}>
            <View style={styles.confirmIconWrapper}>
              <Ionicons name="log-out-outline" size={32} color="#E05C5C" />
            </View>
            <Text style={styles.confirmTitle}>Keluar dari Akun?</Text>
            <Text style={styles.confirmDesc}>Kamu harus login kembali untuk mengakses datamu.</Text>
            <View style={styles.confirmBtnRow}>
              <TouchableOpacity style={styles.confirmCancelBtn} onPress={() => setShowLogoutConfirm(false)}>
                <Text style={styles.confirmCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmLogoutBtn} onPress={handleLogout}>
                <Text style={styles.confirmLogoutText}>Keluar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ── Reusable Field Component ──────────────────────────────────────────────────
function ProfileField({
  icon, label, value, placeholder, editable, multiline, onChangeText,
}: {
  icon: any; label: string; value: string; placeholder: string;
  editable: boolean; multiline?: boolean; onChangeText: (v: string) => void;
}) {
  return (
    <View style={fieldStyles.wrapper}>
      <View style={fieldStyles.iconWrapper}>
        <Ionicons name={icon} size={18} color="#587C71" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={fieldStyles.label}>{label}</Text>
        {editable ? (
          <TextInput
            style={[fieldStyles.input, multiline && fieldStyles.inputMulti]}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor="#B0BCB8"
            multiline={multiline}
            numberOfLines={multiline ? 3 : 1}
          />
        ) : (
          <Text style={[fieldStyles.valueText, !value && fieldStyles.valuePlaceholder]}>
            {value || placeholder}
          </Text>
        )}
      </View>
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EF',
    gap: 12,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E8EFE3',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  label: {
    fontSize: 11,
    color: '#8A9A92',
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    fontSize: 15,
    color: '#334145',
    fontWeight: '500',
    borderBottomWidth: 1.5,
    borderBottomColor: '#587C71',
    paddingBottom: 4,
    paddingTop: 0,
  },
  inputMulti: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  valueText: {
    fontSize: 15,
    color: '#334145',
    fontWeight: '500',
    lineHeight: 22,
  },
  valuePlaceholder: {
    color: '#B0BCB8',
    fontStyle: 'italic',
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: '#8A9A92' },

  // Hero
  heroSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 16,
  },
  heroDecor1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#E8EFE3', top: -80, right: -60, opacity: 0.8,
  },
  heroDecor2: {
    position: 'absolute', width: 140, height: 140, borderRadius: 70,
    backgroundColor: '#C5E6CE', top: -40, left: -40, opacity: 0.5,
  },
  headerRow: {
    width: '100%', flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 20, zIndex: 1,
  },
  screenTitle: { fontSize: 24, fontWeight: '800', color: '#1A1D1E' },

  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E8EFE3', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1.5, borderColor: '#A4B8A9',
  },
  editBtnText: { fontSize: 13, color: '#587C71', fontWeight: '700' },

  editActionRow: { flexDirection: 'row', gap: 8 },
  cancelBtn: {
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1.5, borderColor: '#DCE3E0', backgroundColor: '#FFFFFF',
  },
  cancelBtnText: { fontSize: 13, color: '#8A9A92', fontWeight: '600' },
  saveBtn: {
    borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8,
    backgroundColor: '#587C71', minWidth: 72, alignItems: 'center',
  },
  saveBtnText: { fontSize: 13, color: '#FFFFFF', fontWeight: '700' },

  // Avatar
  avatarWrapper: { position: 'relative', marginBottom: 16, zIndex: 1 },
  avatarCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#334145',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 4, borderColor: '#FFFFFF',
    shadowColor: '#334145', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 12, elevation: 8,
  },
  avatarInitials: { fontSize: 32, fontWeight: '800', color: '#FFFFFF' },
  levelBadge: {
    position: 'absolute', bottom: -4, right: -4,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#E8EFE3',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 4,
  },
  levelBadgeEmoji: { fontSize: 16 },

  profileName: { fontSize: 22, fontWeight: '800', color: '#1A1D1E', marginBottom: 4, zIndex: 1 },
  profileUsername: { fontSize: 14, color: '#587C71', fontWeight: '600', marginBottom: 4, zIndex: 1 },
  profileEmail: { fontSize: 12, color: '#8A9A92', zIndex: 1 },

  // Stats
  statsRow: {
    flexDirection: 'row', marginHorizontal: 16, marginBottom: 16,
    backgroundColor: '#FFFFFF', borderRadius: 20,
    borderWidth: 1.5, borderColor: '#CADCD0',
    overflow: 'hidden',
  },
  statCard: {
    flex: 1, alignItems: 'center', paddingVertical: 20,
  },
  statCardMiddle: {
    borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#EEF2EF',
  },
  statNumber: { fontSize: 28, fontWeight: '800', color: '#334145', marginBottom: 6 },
  statLabel: { fontSize: 11, color: '#8A9A92', textAlign: 'center', lineHeight: 15, fontWeight: '500' },

  // Section
  section: {
    backgroundColor: '#FFFFFF', borderRadius: 20, marginHorizontal: 16,
    marginBottom: 12, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4,
    borderWidth: 1.5, borderColor: '#CADCD0',
  },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: '#8A9A92',
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4,
  },

  // Level
  levelSelector: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#E8EFE3', borderRadius: 16,
    padding: 14, marginBottom: 12, marginTop: 8,
    borderWidth: 1.5, borderColor: '#A4B8A9',
  },
  levelSelectorDisabled: { opacity: 0.8 },
  levelEmoji: { fontSize: 28 },
  levelLabel: { fontSize: 15, fontWeight: '700', color: '#334145', marginBottom: 2 },
  levelDesc: { fontSize: 12, color: '#587C71' },

  // Logout
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFF0F0', borderRadius: 16,
    padding: 16, marginBottom: 12, marginTop: 8,
    borderWidth: 1.5, borderColor: '#FFC2C2',
  },
  logoutText: { fontSize: 15, color: '#E05C5C', fontWeight: '700' },

  // Level Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end',
  },
  levelModal: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 36,
  },
  levelModalHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: '#DCE3E0',
    alignSelf: 'center', marginBottom: 20,
  },
  levelModalTitle: { fontSize: 18, fontWeight: '800', color: '#1A1D1E', marginBottom: 16 },
  levelOption: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 14, borderRadius: 16, marginBottom: 8,
    borderWidth: 1.5, borderColor: '#CADCD0', backgroundColor: '#FAFAFA',
  },
  levelOptionActive: { borderColor: '#587C71', backgroundColor: '#E8EFE3' },
  levelOptionEmoji: { fontSize: 28 },
  levelOptionLabel: { fontSize: 15, fontWeight: '700', color: '#334145', marginBottom: 2 },
  levelOptionDesc: { fontSize: 12, color: '#8A9A92' },

  // Logout Confirm Modal
  confirmOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', alignItems: 'center', padding: 32,
  },
  confirmModal: {
    backgroundColor: '#FFFFFF', borderRadius: 28, padding: 28,
    alignItems: 'center', width: '100%',
    borderWidth: 1.5, borderColor: '#CADCD0',
  },
  confirmIconWrapper: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: '#FFF0F0',
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
    borderWidth: 1.5, borderColor: '#FFC2C2',
  },
  confirmTitle: { fontSize: 20, fontWeight: '800', color: '#1A1D1E', marginBottom: 8 },
  confirmDesc: { fontSize: 14, color: '#8A9A92', textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  confirmBtnRow: { flexDirection: 'row', gap: 12, width: '100%' },
  confirmCancelBtn: {
    flex: 1, padding: 14, borderRadius: 20, alignItems: 'center',
    borderWidth: 1.5, borderColor: '#DCE3E0', backgroundColor: '#FFFFFF',
  },
  confirmCancelText: { fontSize: 15, color: '#334145', fontWeight: '700' },
  confirmLogoutBtn: {
    flex: 1, padding: 14, borderRadius: 20, alignItems: 'center',
    backgroundColor: '#E05C5C',
  },
  confirmLogoutText: { fontSize: 15, color: '#FFFFFF', fontWeight: '700' },
});
