import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Alert, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export default function TabsLayout() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const isFemale = user?.gender === 'Perempuan';
  const accent = isFemale ? '#EC4899' : '#2563EB';

  const handleLogout = () => {
    Alert.alert('Logout', 'Yakin ingin keluar dari akun?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0F172A',
          borderTopColor: '#1E293B',
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: accent,
        tabBarInactiveTintColor: '#94A3B8',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="olahraga"
        options={{
          title: 'Olahraga',
          tabBarIcon: ({ color, size }) => <Ionicons name="barbell" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="youtube"
        options={{
          title: 'YouTube',
          tabBarIcon: ({ color, size }) => <Ionicons name="logo-youtube" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="workout/[id]"
        options={{
          title: 'Logout',
          tabBarIcon: ({ size }) => <Ionicons name="log-out-outline" size={size} color="#F87171" />,
          tabBarButton: (props) => (
            <Pressable onPress={handleLogout} style={props.style}>
              {props.children}
            </Pressable>
          ),
        }}
      />
      {/* Halaman tersembunyi (hanya terbuka saat pilih olahraga) */}
      <Tabs.Screen name="device" options={{ href: null }} />
      <Tabs.Screen name="target" options={{ href: null }} />
    </Tabs>
  );
}