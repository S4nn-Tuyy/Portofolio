import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, FlatList, Animated, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Selamat Datang di PASITA',
    description: 'Aplikasi pintar untuk menemani perjalanan hidroponikmu dari bibit hingga panen.',
    icon: 'leaf-outline',
  },
  {
    id: '2',
    title: 'Pantau Pertumbuhan',
    description: 'Catat perkembangan harian dan ketahui kapan tanamanmu siap dipanen dengan mudah.',
    icon: 'bar-chart-outline',
  },
  {
    id: '3',
    title: 'Pengingat Pintar',
    description: 'Dapatkan notifikasi kapan harus menambah nutrisi atau memeriksa air. Anti lupa!',
    icon: 'notifications-outline',
  }
];

export default function LandingScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const renderItem = ({ item }: { item: typeof SLIDES[0] }) => {
    return (
      <View style={styles.slide}>
        <View style={styles.iconCircle}>
          {item.id === '1' ? (
            <View style={{ justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="leaf" size={70} color="#587C71" />
              <View style={{ position: 'absolute', bottom: -5, right: -5 }}>
                <Ionicons name="water" size={30} color="#3498DB" />
              </View>
            </View>
          ) : (
            <Ionicons name={item.icon as any} size={80} color="#587C71" />
          )}
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    );
  };

  const renderPaginator = () => {
    return (
      <View style={styles.paginatorContainer}>
        {SLIDES.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 24, 8],
            extrapolate: 'clamp',
          });
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View style={[styles.dot, { width: dotWidth, opacity }]} key={i.toString()} />
          );
        })}
      </View>
    );
  };

  return (
    <LinearGradient
      colors={['#E8EFE3', '#B6C4AD', '#728B78']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        
        <View style={{ flex: 3 }}>
          <FlatList
            data={SLIDES}
            renderItem={renderItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled
            bounces={false}
            keyExtractor={(item) => item.id}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
              useNativeDriver: false,
            })}
            scrollEventThrottle={32}
            onViewableItemsChanged={viewableItemsChanged}
            viewabilityConfig={viewConfig}
            ref={slidesRef}
          />
        </View>

        {renderPaginator()}

        <View style={styles.bottomSection}>
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => router.push('/login')}
            activeOpacity={0.8}
          >
            <Text style={styles.loginButtonText}>Masuk (Log In)</Text>
          </TouchableOpacity>

          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Belum punya akun? </Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.signupTextBold}>Daftar Sekarang</Text>
            </TouchableOpacity>
          </View>
        </View>
        
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 40,
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  iconCircle: {
    width: 160,
    height: 160,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1A1D1E',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#334145',
    textAlign: 'center',
    lineHeight: 24,
  },
  paginatorContainer: {
    flexDirection: 'row',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1A1D1E',
    marginHorizontal: 4,
  },
  bottomSection: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginButton: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 20,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#587C71',
  },
  signupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 15,
    color: '#1A1D1E',
  },
  signupTextBold: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
  },
});
