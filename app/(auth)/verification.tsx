import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';

const { height } = Dimensions.get('window');

export default function VerificationScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();

  useEffect(() => {
    // ✅ Listener utama: deteksi SIGNED_IN event dari Supabase
    // Ketika user klik link email → Supabase trigger event ini → redirect otomatis
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session) {
        router.replace('/(tabs)/dashboard');
      }
    });

    // ✅ Fallback polling: cek session setiap 3 detik
    // Diperlukan karena di Android, deep link event kadang tidak terpicu
    const interval = setInterval(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.email_confirmed_at) {
        clearInterval(interval);
        router.replace('/(tabs)/dashboard');
      }
    }, 3000);

    return () => {
      subscription.unsubscribe();
      clearInterval(interval);
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topSection}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back-circle-outline" size={32} color="#000" />
        </TouchableOpacity>
      </View>

      <View style={styles.bottomSheet}>
        <View style={styles.content}>
          <Ionicons name="mail-unread-outline" size={80} color="#7FAFC9" style={styles.icon} />
          
          <Text style={styles.title}>Periksa Email Anda</Text>
          <Text style={styles.subtitle}>
            Kami telah mengirimkan link konfirmasi ke:
          </Text>
          <Text style={styles.emailText}>{email}</Text>
          
          <Text style={styles.instruction}>
            Silakan buka kotak masuk email Anda dan klik link konfirmasi. Aplikasi akan otomatis membawamu ke dashboard.
          </Text>

          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#7FAFC9" />
            <Text style={styles.loadingText}>Menunggu konfirmasi...</Text>
          </View>

          <TouchableOpacity 
            style={styles.fallbackButton} 
            onPress={() => router.push('/login')} 
          >
            <Text style={styles.fallbackButtonText}>Sudah konfirmasi? Login di sini</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#7FAFC9',
  },
  topSection: {
    height: height * 0.15,
    paddingHorizontal: 24,
    justifyContent: 'center',
    paddingTop: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 40,
    alignItems: 'center',
  },
  icon: {
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 5,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 25,
    textAlign: 'center',
  },
  instruction: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#7FAFC9',
    fontWeight: '600',
  },
  fallbackButton: {
    marginTop: 10,
    padding: 10,
  },
  fallbackButtonText: {
    color: '#A0A0A0',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});
