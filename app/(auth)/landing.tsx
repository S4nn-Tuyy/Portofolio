import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { height } = Dimensions.get('window');

export default function LandingScreen() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={['#7FAFC9', '#B6D6D7', '#C3CEBD']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        
        {/* Logo and Subtitle Section */}
        <View style={styles.content}>
          <Text style={styles.logo}>PASITA</Text>
          <Text style={styles.subtitle}>
            Learn how plants grow through{'\n'}every stage of their life cycle.
          </Text>
        </View>

        {/* Buttons Section */}
        <View style={styles.bottomSection}>
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => router.push('/login')}
            activeOpacity={0.8}
          >
            <Text style={styles.loginButtonText}>Log In</Text>
          </TouchableOpacity>

          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.signupTextBold}>Sign Up</Text>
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
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: height * 0.1, // Push it down a bit from true center
  },
  logo: {
    fontSize: 54,
    fontWeight: '300',
    color: '#334145', // Dark grayish green
    letterSpacing: 2,
    fontFamily: 'serif', // Placeholder for elegant serif font
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#334145',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 40,
  },
  bottomSection: {
    paddingHorizontal: 30,
    paddingBottom: 60,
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
    fontWeight: '600',
    color: '#000000',
  },
  signupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
    color: '#334145',
  },
  signupTextBold: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
  },
});
