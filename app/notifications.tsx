import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  icon: string;
  type: 'info' | 'warning' | 'success' | 'task';
  read: boolean;
  route?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    title: '🌱 Sistem Baru Siap!',
    body: 'Selamat! Kangkung hidroponik pertama Anda berhasil didaftarkan ke sistem. Ketuk kartu ini untuk melihat daftar tanaman Anda.',
    time: 'Baru saja',
    icon: 'leaf',
    type: 'success',
    read: false,
    route: '/(tabs)/plants',
  },
  {
    id: '2',
    title: '🧪 Analisis AI: Selada Sehat',
    body: 'Hasil pemindaian daun Selada menunjukkan warna hijau segar dan kondisi optimal. Ketuk kartu ini untuk memantau kesehatan tanaman Anda.',
    time: '2 jam yang lalu',
    icon: 'checkmark-circle',
    type: 'info',
    read: false,
    route: '/(tabs)/plants',
  },
  {
    id: '3',
    title: '💦 Pengingat: Air & Nutrisi',
    body: 'Sudah waktunya memeriksa tingkat air bak penampung dan nilai PPM nutrisi AB-Mix. Ketuk kartu ini untuk melihat checklist pengingat.',
    time: '1 hari yang lalu',
    icon: 'water',
    type: 'task',
    read: true,
    route: '/(tabs)/reminders',
  },
  {
    id: '4',
    title: '⚠️ Peringatan AI: Gejala Kekurangan Cahaya',
    body: 'Analisis daun Bayam Merah menunjukkan pertumbuhan memanjang. Ketuk kartu ini untuk membaca panduan penempatan matahari.',
    time: '2 hari yang lalu',
    icon: 'warning',
    type: 'warning',
    read: true,
    route: '/(tabs)/guide',
  }
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalBody, setModalBody] = useState('');
  const [modalType, setModalType] = useState<'info' | 'success' | 'warning' | 'confirm'>('info');
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);
  const [onConfirm, setOnConfirm] = useState<(() => void) | null>(null);

  const requestPermissions = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  };

  const handleTestNotification = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        setModalTitle('Izin Ditolak ⚠️');
        setModalBody('Aplikasi membutuhkan izin notifikasi agar dapat mengirim pengingat. Silakan aktifkan izin notifikasi di pengaturan HP Anda.');
        setModalType('warning');
        setSelectedNotification(null);
        setModalVisible(true);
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

      // Add to local state list to show history immediately!
      const newNotification: NotificationItem = {
        id: Date.now().toString(),
        title: '🌱 Pengingat Perawatan PASITA',
        body: 'Halo Petani Modern! Waktunya mengecek larutan nutrisi dan nilai pH tanaman hidroponik Anda hari ini agar tetap subur dan segar! Ketuk kartu ini untuk langsung pergi ke checklist perawatan.',
        time: 'Baru saja',
        icon: 'notifications',
        type: 'task',
        read: false,
        route: '/(tabs)/reminders',
      };
      
      setNotifications(prev => [newNotification, ...prev]);

      setModalTitle('Notifikasi Terkirim! 🎉');
      setModalBody('Notifikasi uji coba berhasil dikirim. Silakan periksa panel notifikasi HP Anda!');
      setModalType('success');
      setSelectedNotification(null);
      setModalVisible(true);
    } catch (error) {
      console.error('Gagal mengirim notifikasi:', error);
      setModalTitle('Error ⚠️');
      setModalBody('Gagal mengirimkan notifikasi uji coba.');
      setModalType('warning');
      setSelectedNotification(null);
      setModalVisible(true);
    }
  };

  const handleClearAll = () => {
    setModalTitle('Hapus Semua Riwayat ⚠️');
    setModalBody('Apakah Anda yakin ingin menghapus semua riwayat pemberitahuan? Tindakan ini tidak dapat dibatalkan.');
    setModalType('confirm');
    setSelectedNotification(null);
    setOnConfirm(() => () => setNotifications([]));
    setModalVisible(true);
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(item => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const handleNotificationClick = (item: NotificationItem) => {
    handleMarkAsRead(item.id);
    setSelectedNotification(item);
    setModalTitle(item.title);
    setModalBody(item.body);
    setModalType(item.type === 'warning' ? 'warning' : 'info');
    setModalVisible(true);
  };

  const getIconColor = (type: NotificationItem['type']) => {
    switch (type) {
      case 'success': return '#4CAF50';
      case 'warning': return '#FF9800';
      case 'task': return '#587C71';
      default: return '#2196F3';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Decorative Circles */}
      <View style={styles.decorCircle1} pointerEvents="none" />
      <View style={styles.decorCircle2} pointerEvents="none" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#334145" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pemberitahuan</Text>
        {notifications.length > 0 ? (
          <TouchableOpacity style={styles.clearButton} onPress={handleClearAll}>
            <Text style={styles.clearButtonText}>Hapus</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Test Tool Card */}
        <View style={styles.testCard}>
          <View style={styles.testHeaderRow}>
            <View style={styles.testIconWrapper}>
              <Ionicons name="construct-outline" size={20} color="#587C71" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.testTitle}>Uji Coba Pengingat</Text>
              <Text style={styles.testDesc}>Pastikan fitur notifikasi otomatis berfungsi di HP Anda dengan mengetuk tombol di bawah.</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.testButton} onPress={handleTestNotification}>
            <Ionicons name="notifications-outline" size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.testButtonText}>Kirim Notifikasi Tes</Text>
          </TouchableOpacity>
        </View>

        {/* Notifications List */}
        <Text style={styles.sectionTitle}>Semua Pemberitahuan</Text>

        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={64} color="#8A9A92" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>Belum ada pemberitahuan</Text>
            <Text style={styles.emptySubtitle}>Pemberitahuan otomatis atau hasil analisis AI akan muncul di sini.</Text>
          </View>
        ) : (
          notifications.map(item => (
            <TouchableOpacity 
              key={item.id} 
              style={[styles.notificationCard, !item.read && styles.unreadCard]}
              onPress={() => handleNotificationClick(item)}
              activeOpacity={0.8}
            >
              <View style={[styles.statusIndicator, { backgroundColor: getIconColor(item.type) }]} />
              <View style={styles.cardContent}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardTime}>{item.time}</Text>
                </View>
                <Text style={styles.cardBody}>{item.body}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Reusable Premium Custom Modal */}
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
                  modalType === 'success' ? 'checkmark-circle' :
                  modalType === 'warning' ? 'warning' :
                  modalType === 'confirm' ? 'trash-outline' : 'information-circle'
                } 
                size={28} 
                color={
                  modalType === 'success' ? '#4CAF50' :
                  modalType === 'warning' ? '#FF9800' :
                  modalType === 'confirm' ? '#E53935' : '#587C71'
                } 
              />
              <Text style={[
                styles.modalHeaderTitle,
                modalType === 'success' && { color: '#4CAF50' },
                modalType === 'warning' && { color: '#FF9800' },
                modalType === 'confirm' && { color: '#E53935' }
              ]}>
                {modalTitle}
              </Text>
            </View>
            
            <Text style={styles.modalDescription}>{modalBody}</Text>
            
            <View style={styles.modalButtonsRow}>
              {modalType === 'confirm' ? (
                <>
                  <TouchableOpacity 
                    style={[styles.modalBtn, styles.modalCancelBtn]} 
                    onPress={() => setModalVisible(false)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.modalCancelBtnText}>Batal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalBtn, styles.modalActionBtn, { backgroundColor: '#E53935' }]} 
                    onPress={() => {
                      if (onConfirm) onConfirm();
                      setModalVisible(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.modalActionBtnText}>Hapus</Text>
                  </TouchableOpacity>
                </>
              ) : selectedNotification?.route ? (
                <>
                  <TouchableOpacity 
                    style={[styles.modalBtn, styles.modalCancelBtn]} 
                    onPress={() => setModalVisible(false)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.modalCancelBtnText}>Tutup</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalBtn, styles.modalActionBtn, { backgroundColor: '#587C71' }]} 
                    onPress={() => {
                      setModalVisible(false);
                      router.push(selectedNotification.route as any);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.modalActionBtnText}>Buka Halaman</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity 
                  style={[styles.modalBtn, styles.modalSingleBtn]} 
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
  container: {
    flex: 1,
    backgroundColor: '#F4F7F5',
  },
  decorCircle1: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#E8EFE3',
    top: -60,
    left: -80,
    zIndex: 0,
    opacity: 0.8,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#DCE3D4',
    bottom: -40,
    right: -60,
    zIndex: 0,
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 20 : 16,
    paddingBottom: 16,
    zIndex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#334145',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearButtonText: {
    fontSize: 14,
    color: '#E53935',
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
    zIndex: 1,
  },
  testCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    marginBottom: 24,
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  testHeaderRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  testIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8EFE3',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CADCD0',
  },
  testTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334145',
    marginBottom: 2,
  },
  testDesc: {
    fontSize: 12,
    color: '#8A9A92',
    lineHeight: 16,
  },
  testButton: {
    backgroundColor: '#587C71',
    borderRadius: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334145',
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334145',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#8A9A92',
    textAlign: 'center',
    lineHeight: 18,
  },
  notificationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#CADCD0',
    marginBottom: 12,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  unreadCard: {
    borderColor: '#587C71',
    backgroundColor: '#FAFDFB',
  },
  statusIndicator: {
    width: 6,
    height: '100%',
  },
  cardContent: {
    flex: 1,
    padding: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334145',
    flex: 1,
    marginRight: 8,
  },
  cardTime: {
    fontSize: 11,
    color: '#8A9A92',
  },
  cardBody: {
    fontSize: 12,
    color: '#6A7B73',
    lineHeight: 18,
  },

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
  modalBtn: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtn: {
    backgroundColor: '#F0F5F2',
    borderWidth: 1.5,
    borderColor: '#CADCD0',
  },
  modalCancelBtnText: {
    color: '#8A9A92',
    fontSize: 15,
    fontWeight: '700',
  },
  modalActionBtn: {
    backgroundColor: '#587C71',
  },
  modalActionBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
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
