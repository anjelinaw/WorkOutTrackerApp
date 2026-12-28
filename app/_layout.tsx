import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { WorkoutHistoryProvider } from '../context/WorkoutHistoryContext';
import { registerForPushNotificationsAsync } from '../services/notificationService';

function RootLayoutNav() {
  const { user } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/welcome');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, segments]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    registerForPushNotificationsAsync();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="(auth)/welcome" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)/login" options={{ title: 'Login', headerStyle: { backgroundColor: '#0F172A' }, headerTintColor: '#fff' }} />
      <Stack.Screen name="(auth)/register" options={{ title: 'Buat Akun', headerStyle: { backgroundColor: '#0F172A' }, headerTintColor: '#fff' }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <WorkoutHistoryProvider>
        <RootLayoutNav />
      </WorkoutHistoryProvider>
    </AuthProvider>
  );
}