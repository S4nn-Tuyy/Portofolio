import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Animated, Image, Dimensions,
  Easing, Modal, TouchableOpacity, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PERMISSIONS_ASKED_KEY = 'pasita_permissions_asked';

const { width, height } = Dimensions.get('window');

// ─── Permission Items Config ───────────────────────────────────────────────
const PERMISSION_ITEMS = [
  {
    icon: 'notifications' as const,
    color: '#F4A261',
    bg: 'rgba(244, 162, 97, 0.15)',
    title: 'Notifikasi',
    desc: 'Terima pengingat perawatan tanaman, jadwal penyiraman, dan pembaruan status panen tepat waktu.',
  },
  {
    icon: 'camera' as const,
    color: '#52B788',
    bg: 'rgba(82, 183, 136, 0.15)',
    title: 'Kamera',
    desc: 'Ambil foto tanaman kamu langsung dari kamera untuk analisis penyakit berbasis AI.',
  },
  {
    icon: 'images' as const,
    color: '#4361EE',
    bg: 'rgba(67, 97, 238, 0.15)',
    title: 'Galeri',
    desc: 'Pilih foto dari galeri untuk diunggah dan dianalisis kondisi tanaman kamu.',
  },
];

export default function Index() {
  const router = useRouter();
  const [showPermModal, setShowPermModal] = useState(false);
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const modalSlide = useRef(new Animated.Value(80)).current;

  // --- Stage 1: Water Drop Anim values ---
  const waterDropY = useRef(new Animated.Value(-250)).current;
  const waterDropOpacity = useRef(new Animated.Value(0)).current;
  const waterDropScale = useRef(new Animated.Value(0.7)).current;

  // --- Stage 2: Splash Ripple Anim values ---
  const rippleScale1 = useRef(new Animated.Value(0.4)).current;
  const rippleOpacity1 = useRef(new Animated.Value(0)).current;
  const rippleScale2 = useRef(new Animated.Value(0.4)).current;
  const rippleOpacity2 = useRef(new Animated.Value(0)).current;

  // --- Stage 3: Logo Reveal Anim values ---
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(-45)).current; // starts rotated -45deg
  const logoOpacity = useRef(new Animated.Value(0)).current;
  
  // --- Stage 4: Typography & Badge Anim values ---
  const textFade = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(30)).current;
  
  const subFade = useRef(new Animated.Value(0)).current;
  const subTranslateY = useRef(new Animated.Value(20)).current;

  const badgeFade = useRef(new Animated.Value(0)).current;
  const badgeScale = useRef(new Animated.Value(0.6)).current;

  // Continuous Tech Halo Glow breath
  const glowOpacity = useRef(new Animated.Value(0.2)).current;
  const glowScale = useRef(new Animated.Value(1)).current;

  // Global Page Exit Fade
  const globalExitFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 1. Continuous pulsing tech halo glow
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(glowOpacity, {
            toValue: 0.45,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.2,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(glowScale, {
            toValue: 1.15,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowScale, {
            toValue: 1.0,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // 2. Orchestrated Symphonic Animation Pipeline (Slow water drop fall + Snappy impact & reveal)
    // A. Start Slow Graceful Water Drop falling
    Animated.parallel([
      Animated.timing(waterDropY, {
        toValue: -20, // stop right above impact point
        duration: 1200, // Slow, peaceful gravity slide
        easing: Easing.bezier(0.25, 0.1, 0.25, 1.0), // elegant smooth curve
        useNativeDriver: true,
      }),
      Animated.timing(waterDropOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(waterDropScale, {
        toValue: 1.1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // --- Impact Trigger Moment! Snappy parallel delayed triggers ---

      // 1. Water drop disappears instantly
      Animated.parallel([
        Animated.timing(waterDropOpacity, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(waterDropY, {
          toValue: 10,
          duration: 80,
          useNativeDriver: true,
        }),
      ]).start();

      // 2. Primary Splash Ripple expands rapidly but smoothly
      Animated.sequence([
        Animated.parallel([
          Animated.timing(rippleOpacity1, {
            toValue: 0.8,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(rippleScale1, {
            toValue: 2.5,
            duration: 800,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(rippleOpacity1, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();

      // 3. Secondary Delayed Ripple for organic echo effect
      Animated.sequence([
        Animated.delay(120),
        Animated.parallel([
          Animated.timing(rippleOpacity2, {
            toValue: 0.6,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(rippleScale2, {
            toValue: 3.0,
            duration: 900,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(rippleOpacity2, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();

      // 4. Logo blooms instantly on impact with rotation and snappy spring physics
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 38, // snappy spring bloom
          useNativeDriver: true,
        }),
        Animated.spring(logoRotate, {
          toValue: 0,
          friction: 6,
          tension: 20,
          useNativeDriver: true,
        }),
      ]).start();

      // 5. Brand Title slides up with snappy delay (150ms after impact)
      Animated.sequence([
        Animated.delay(150),
        Animated.parallel([
          Animated.timing(textFade, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.spring(textTranslateY, {
            toValue: 0,
            friction: 6,
            tension: 40,
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      // 6. Subtitle & Bio Badge fade in shortly after (350ms after impact)
      Animated.sequence([
        Animated.delay(350),
        Animated.parallel([
          Animated.timing(subFade, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
          Animated.spring(subTranslateY, {
            toValue: 0,
            friction: 6,
            useNativeDriver: true,
          }),
          Animated.timing(badgeFade, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.spring(badgeScale, {
            toValue: 1,
            friction: 5,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    });

    // 3. Final cross-fade exit and page redirect:
    // Drop fall takes 1.2s. Snappy reveal takes 1.5s (completes at 2.7s total).
    // Add 2.0-second delay: exit triggers at 4.7s, redirect at 5.2s.
    const timer = setTimeout(() => {
      Animated.timing(globalExitFade, {
        toValue: 0,
        duration: 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start(async () => {
        // Check if this is first launch (permissions not asked yet)
        const permissionsAsked = await AsyncStorage.getItem(PERMISSIONS_ASKED_KEY);
        if (!permissionsAsked) {
          // First launch — show permission modal
          setShowPermModal(true);
          Animated.parallel([
            Animated.timing(modalOpacity, {
              toValue: 1,
              duration: 350,
              useNativeDriver: true,
            }),
            Animated.spring(modalSlide, {
              toValue: 0,
              friction: 7,
              tension: 40,
              useNativeDriver: true,
            }),
          ]).start();
        } else {
          // Already asked — go straight to auth check
          await navigateToApp();
        }
      });
    }, 4700);

    return () => clearTimeout(timer);
  }, []);

  const navigateToApp = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      router.replace('/(tabs)/dashboard');
    } else {
      router.replace('/landing');
    }
  };

  const handleGrantPermissions = async () => {
    try {
      // 1. Notifications
      await Notifications.requestPermissionsAsync();

      // 2. Camera
      await ImagePicker.requestCameraPermissionsAsync();

      // 3. Media Library / Gallery
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    } catch (e) {
      console.log('Permission request error:', e);
    } finally {
      // Mark that we've asked for permissions
      await AsyncStorage.setItem(PERMISSIONS_ASKED_KEY, 'true');
      setShowPermModal(false);
      await navigateToApp();
    }
  };

  // Interpolate logo rotation for safety
  const logoRotationStr = logoRotate.interpolate({
    inputRange: [-45, 0],
    outputRange: ['-45deg', '0deg'],
  });

  return (
    <Animated.View style={[styles.mainOverlay, { opacity: globalExitFade }]}>
      <LinearGradient
        colors={['#E8EFE3', '#B6C4AD', '#728B78']}
        style={styles.container}
      >
        {/* Continuous Pulsing Tech Glow */}
        <Animated.View 
          style={[
            styles.glowCircle, 
            { 
              opacity: glowOpacity,
              transform: [{ scale: glowScale }] 
            }
          ]} 
        />

        <View style={styles.splashContent}>
          {/* Stage 1: Water Drop falling */}
          <Animated.View
            style={[
              styles.waterDrop,
              {
                opacity: waterDropOpacity,
                transform: [
                  { translateY: waterDropY },
                  { scale: waterDropScale }
                ]
              }
            ]}
          >
            <View style={styles.waterDropShape} />
          </Animated.View>

          {/* Radial Impact Ripples */}
          <Animated.View
            style={[
              styles.ripple,
              {
                opacity: rippleOpacity1,
                transform: [{ scale: rippleScale1 }]
              }
            ]}
          />
          <Animated.View
            style={[
              styles.ripple,
              {
                opacity: rippleOpacity2,
                transform: [{ scale: rippleScale2 }]
              }
            ]}
          />

          {/* Stage 2: Animated App Logo Wrapper */}
          <Animated.View
            style={[
              styles.logoWrapper,
              {
                opacity: logoOpacity,
                transform: [
                  { scale: logoScale },
                  { rotate: logoRotationStr }
                ]
              }
            ]}
          >
            <Image
              source={require('./pasita_logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </Animated.View>

          {/* Stage 3: Brand Text & Badging */}
          <View style={styles.brandWrapper}>
            <Animated.View
              style={[
                styles.brandContainer,
                {
                  opacity: textFade,
                  transform: [{ translateY: textTranslateY }]
                }
              ]}
            >
              <Text style={styles.appName}>PASITA</Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.subContainer,
                {
                  opacity: subFade,
                  transform: [{ translateY: subTranslateY }]
                }
              ]}
            >
              <Text style={styles.appSubtitle}>Smart Hydroponics & Plant Monitor</Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.badge,
                {
                  opacity: badgeFade,
                  transform: [{ scale: badgeScale }]
                }
              ]}
            >
              <Text style={styles.badgeText}>🌿 Cerdas, Presisi & Organik</Text>
            </Animated.View>
          </View>
        </View>
      </LinearGradient>

      {/* ── Permission Modal ── */}
      <Modal
        visible={showPermModal}
        transparent
        animationType="none"
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          <Animated.View
            style={[
              styles.modalSheet,
              {
                opacity: modalOpacity,
                transform: [{ translateY: modalSlide }],
              },
            ]}
          >
            {/* Handle bar */}
            <View style={styles.modalHandle} />

            {/* Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalIconCircle}>
                <Ionicons name="shield-checkmark" size={28} color="#52B788" />
              </View>
              <Text style={styles.modalTitle}>Izin Aplikasi</Text>
              <Text style={styles.modalSubtitle}>
                PASITA membutuhkan beberapa izin agar semua fitur berjalan dengan optimal.
              </Text>
            </View>

            {/* Permission Items */}
            <View style={styles.permList}>
              {PERMISSION_ITEMS.map((item) => (
                <View key={item.title} style={styles.permRow}>
                  <View style={[styles.permIconBox, { backgroundColor: item.bg }]}>
                    <Ionicons name={item.icon} size={22} color={item.color} />
                  </View>
                  <View style={styles.permTextBox}>
                    <Text style={styles.permTitle}>{item.title}</Text>
                    <Text style={styles.permDesc}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* CTA Button */}
            <TouchableOpacity
              style={styles.grantBtn}
              activeOpacity={0.85}
              onPress={handleGrantPermissions}
            >
              <LinearGradient
                colors={['#52B788', '#2D6A4F']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.grantBtnGradient}
              >
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.grantBtnText}>Izinkan Semua Akses</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Skip */}
            <TouchableOpacity
              style={styles.skipBtn}
              onPress={async () => {
                await AsyncStorage.setItem(PERMISSIONS_ASKED_KEY, 'true');
                setShowPermModal(false);
                await navigateToApp();
              }}
            >
              <Text style={styles.skipText}>Lewati, tanya lagi nanti</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mainOverlay: {
    flex: 1,
    backgroundColor: '#728B78',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashContent: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: 400,
    width: width,
  },
  // Glowing Halo Tech
  glowCircle: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 60,
    elevation: 25,
  },
  // Falling Water Drop Shape
  waterDrop: {
    position: 'absolute',
    top: 30,
    zIndex: 10,
    width: 24,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waterDropShape: {
    width: 18,
    height: 18,
    backgroundColor: '#EBF5FB',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 100,
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
    transform: [{ rotate: '-45deg' }],
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#3498DB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  // Impact Radial Ripples
  ripple: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#E8F8F5',
    backgroundColor: 'rgba(232, 248, 245, 0.05)',
  },
  // Logo Wrapper
  logoWrapper: {
    width: 170,
    height: 170,
    backgroundColor: '#FFFFFF',
    borderRadius: 85,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#587C71',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 20,
    zIndex: 5,
  },
  logoImage: {
    width: 120,
    height: 120,
  },
  // Typography
  brandWrapper: {
    alignItems: 'center',
    marginTop: 10,
  },
  brandContainer: {
    height: 50,
    justifyContent: 'center',
  },
  appName: {
    fontSize: 42,
    fontWeight: '900',
    color: '#1A1D1E',
    letterSpacing: 6,
    textShadowColor: 'rgba(255, 255, 255, 0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subContainer: {
    height: 25,
    justifyContent: 'center',
  },
  appSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3D4F46',
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 7,
    marginTop: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2F483A',
  },

  // ── Permission Modal Styles ──────────────────────────────────────────
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 20, 14, 0.72)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: 36,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHandle: {
    width: 44,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(82, 183, 136, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(82, 183, 136, 0.3)',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1D1E',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  modalSubtitle: {
    fontSize: 13.5,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  permList: {
    gap: 14,
    marginBottom: 28,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  permIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  permTextBox: {
    flex: 1,
    paddingTop: 2,
  },
  permTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1D1E',
    marginBottom: 3,
  },
  permDesc: {
    fontSize: 12.5,
    color: '#6B7280',
    lineHeight: 18,
  },
  grantBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#2D6A4F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  grantBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  grantBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
});

