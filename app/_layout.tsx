import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PlantProvider } from '../context/PlantContext';
import { AuthProvider } from '../context/AuthContext';
import { COLORS } from '../constants/hydroponics';

export default function RootLayout() {
  return (
    <AuthProvider>
      <PlantProvider>
        <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.background,
          },
          headerTintColor: COLORS.text,
          headerTitleStyle: {
            fontWeight: '700',
          },
          contentStyle: {
            backgroundColor: COLORS.background,
          },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="plant/add"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="plant/wizard"
          options={{
            headerShown: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="plant/harvest"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="plant/monitor-detail"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="plant/[id]"
          options={{
            title: 'Detail Tanaman',
          }}
        />
        <Stack.Screen
          name="plant/condition"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="plant/history"
          options={{
            title: 'Riwayat Pertumbuhan',
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
      <StatusBar style="light" />
      </PlantProvider>
    </AuthProvider>
  );
}
