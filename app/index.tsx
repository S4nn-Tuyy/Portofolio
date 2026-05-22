import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image, Dimensions, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../lib/supabase';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function Index() {
  const router = useRouter();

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
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          router.replace('/(tabs)/dashboard');
        } else {
          router.replace('/landing');
        }
      });
    }, 4700);

    return () => clearTimeout(timer);
  }, []);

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
            <View style={{ justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="leaf" size={75} color="#587C71" />
              <View style={{ position: 'absolute', bottom: -6, right: -6 }}>
                <Ionicons name="water" size={32} color="#3498DB" />
              </View>
            </View>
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
    transform: [{ rotate: '-45deg' }], // Creates drop teardrop shape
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
});
