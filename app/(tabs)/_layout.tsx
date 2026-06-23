import { Tabs } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/hydroponics';

function TabIcon({ icon, label, focused }: { icon: string; label: string; focused: boolean }) {
  return (
    <View style={styles.tabItem}>
      <View style={[styles.iconContainer, focused && styles.iconContainerFocused]}>
        <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>{icon}</Text>
      </View>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.background,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTintColor: COLORS.text,
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 20,
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
          position: 'absolute',
          bottom: 20,
          left: 20,
          right: 20,
          borderRadius: 30,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
        },
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#587C71',
        tabBarInactiveTintColor: '#A0A0A0',
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🏠" label="Home" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="monitor"
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="📊" label="Pantau" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="plants"
        options={{
          headerShown: false,
          title: 'Tanaman Saya',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🌿" label="Tanaman" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="reminders"
        options={{
          headerShown: false,
          title: 'Pengingat',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🔔" label="Reminder" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="guide"
        options={{
          headerShown: false,
          title: 'Panduan',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="📖" label="Panduan" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          href: null, // Akses via avatar di pojok kiri atas dashboard
          headerShown: false,
          title: 'Profil',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
    width: 64,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  iconContainerFocused: {
    backgroundColor: '#C5E6CE', // Hijau muda yang lebih pekat dan jelas
  },
  tabIcon: {
    fontSize: 20,
  },
  tabIconFocused: {
    fontSize: 20,
  },
  tabLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  tabLabelFocused: {
    color: '#587C71', // Warna sage green
    fontWeight: '700',
  },
});
