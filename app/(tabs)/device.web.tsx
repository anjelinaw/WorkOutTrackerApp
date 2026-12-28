import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutHistory } from '../../context/WorkoutHistoryContext';

export default function DeviceWebScreen() {
  const { mode, workout, youtubeId } = useLocalSearchParams<{
    mode?: string;
    workout?: string;
    youtubeId?: string;
  }>();
  const router = useRouter();
  const { addHistory } = useWorkoutHistory();
  const isCamera = mode === 'camera';

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.topTitle}>
          {isCamera ? `Kamera: ${workout || 'Latihan'}` : `Maps: ${workout || 'Lari / Jalan'}`}
        </Text>
      </View>

      <View style={styles.card}>
        <Ionicons
          name={isCamera ? 'camera-outline' : 'map-outline'}
          size={48}
          color="#EC4899"
        />
        <Text style={styles.title}>
          {isCamera ? 'Mode Kamera Gerakan (Mobile)' : 'Mode Navigasi GPS & Maps (Mobile)'}
        </Text>
        <Text style={styles.desc}>
          Fitur {isCamera ? 'Kamera live & garis panduan gerakan' : 'peta GPS Leaflet & karakter bergerak'} hanya tersedia saat dibuka di aplikasi Expo Go (Android/iOS).
        </Text>

        {youtubeId && isCamera && (
          <Text style={styles.sub}>Video Referensi ID: {youtubeId}</Text>
        )}

        <Pressable
          style={styles.btn}
          onPress={() => {
            addHistory(workout || (isCamera ? 'Latihan Kamera' : 'Lari / Jalan'), 20, 150);
            router.replace('/(tabs)');
          }}
        >
          <Ionicons name="checkmark-done" size={18} color="#fff" />
          <Text style={styles.btnText}>Simpan Selesai Olahraga ke Histori</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F172A', padding: 20, paddingTop: 48 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  backBtn: { padding: 8, backgroundColor: '#1E293B', borderRadius: 10 },
  topTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  title: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  desc: { color: '#94A3B8', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  sub: { color: '#F472B6', fontSize: 12 },
  btn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  btnText: { color: '#FFFFFF', fontWeight: 'bold' },
});