import React, { useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, Linking, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { scheduleWorkoutReminder, cancelReminder } from '../../services/notificationService';

interface VideoItem {
  id: string;
  youtubeId: string;
  category: string;
  title: string;
  channel: string;
  duration: string;
}

const ALL_VIDEOS: VideoItem[] = [
  { id: 'v1', youtubeId: 'ASdvN_XEl_c', category: 'plank', title: 'How To Do A Plank Correctly (5 Min Core)', channel: 'ATHLEAN-X', duration: '05:12' },
  { id: 'v2', youtubeId: 'pSHjTRCQxIw', category: 'plank', title: '5 Minute Plank Challenge For Beginners', channel: 'MadFit', duration: '05:30' },
  { id: 'v3', youtubeId: 'v7AYKMP6rOE', category: 'yoga', title: 'Yoga For Complete Beginners - 20 Minute Practice', channel: 'Yoga With Adriene', duration: '20:00' },
  { id: 'v4', youtubeId: 'sTANio_2E0Q', category: 'yoga', title: '15 Min Morning Yoga Flow (Relaksasi)', channel: 'SarahBethYoga', duration: '15:10' },
  { id: 'v5', youtubeId: 'KmaY0rT0s_A', category: 'pilates', title: '20 MIN FULL BODY PILATES WORKOUT', channel: 'Move With Nicole', duration: '20:15' },
  { id: 'v6', youtubeId: '2pLT-olgUJs', category: 'pilates', title: 'Get Abs in 2 Weeks | Core & Pinggang', channel: 'Chloe Ting', duration: '11:25' },
  { id: 'v7', youtubeId: 'ml6cT4AZdqI', category: 'hiit', title: '30-Minute HIIT Cardio Workout with Warm Up', channel: 'SELF', duration: '30:00' },
  { id: 'v8', youtubeId: 'UItWltVZZmE', category: 'cardio', title: '20 MIN FULL BODY WORKOUT - Beginner Friendly', channel: 'Pamela Reif', duration: '20:00' },
  { id: 'v9', youtubeId: 'IODxDxX7oi4', category: 'push', title: 'The Perfect Push Up | Do It Right', channel: 'Calisthenicmovement', duration: '04:50' },
  { id: 'v10', youtubeId: 'aclHkVaku9U', category: 'squat', title: 'How To Do A Squat Properly (Glute & Leg)', channel: 'Bowflex', duration: '03:20' },
  { id: 'v11', youtubeId: 'gC_L9qAHVJ8', category: 'zumba', title: '30 Min Dance Cardio / Zumba Fat Burn', channel: 'Body Project', duration: '30:10' },
  { id: 'v12', youtubeId: 'eGo4IYlbE5g', category: 'pull', title: 'How To Do Pull Ups Properly', channel: 'Calisthenicmovement', duration: '06:15' },
];

export default function YouTubeScreen() {
  const { workout } = useLocalSearchParams<{ workout?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [lastNotifId, setLastNotifId] = useState<string | null>(null);

  const isFemale = user?.gender === 'Perempuan';
  const accent = isFemale ? '#EC4899' : '#2563EB';

  const query = (workout || '').toLowerCase();
  const matchedVideos = query
    ? ALL_VIDEOS.filter(
        (v) =>
          query.includes(v.category) ||
          v.title.toLowerCase().includes(query) ||
          v.category.includes(query.split(' ')[0])
      )
    : [];

  const videosToShow = matchedVideos.length > 0 ? matchedVideos : ALL_VIDEOS.slice(0, 6);

  const handleSetReminder = async () => {
    const target = workout || 'Latihan Harian';
    const id = await scheduleWorkoutReminder(target, 5);
    if (id) setLastNotifId(id);
    Alert.alert('Pengingat Aktif (Modul 6)', `Notifikasi untuk "${target}" muncul dalam 5 detik!`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.header}>Rekomendasi YouTube</Text>
      <Text style={[styles.sub, { color: accent }]}>
        {workout ? `Pilihan: ${workout}` : 'Pilih olahraga di Tab Olahraga untuk filter otomatis'}
      </Text>

      <View style={styles.actionRow}>
        <Pressable style={[styles.actionBtn, { backgroundColor: accent }]} onPress={handleSetReminder}>
          <Ionicons name="notifications" size={16} color="#fff" />
          <Text style={styles.actionText}>Pengingat 5d</Text>
        </Pressable>

        {lastNotifId && (
          <Pressable
            style={[styles.actionBtn, { backgroundColor: '#DC2626', flex: 0.5 }]}
            onPress={async () => {
              await cancelReminder(lastNotifId);
              setLastNotifId(null);
            }}
          >
            <Text style={styles.actionText}>Batal</Text>
          </Pressable>
        )}
      </View>

      {videosToShow.map((vid) => {
        const thumbUrl = `https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`;
        return (
          <View key={vid.id} style={styles.card}>
            <Pressable
              style={styles.thumbWrap}
              onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${vid.youtubeId}`)}
            >
              <Image source={{ uri: thumbUrl }} style={styles.thumb} resizeMode="cover" />
              <View style={styles.playOverlay}>
                <Ionicons name="play-circle" size={48} color="#FFFFFF" />
              </View>
              <View style={styles.durationBadge}>
                <Text style={styles.durationText}>{vid.duration}</Text>
              </View>
            </Pressable>
            <View style={styles.info}>
              <Text style={styles.title}>{vid.title}</Text>
              <Text style={styles.channel}>{vid.channel} • YouTube</Text>
              <Pressable
                style={[styles.camBtn, { backgroundColor: '#0F766E' }]}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/device',
                    params: {
                      mode: 'camera',
                      workout: workout || vid.title,
                      youtubeId: vid.youtubeId,
                    },
                  })
                }
              >
                <Ionicons name="camera" size={16} color="#fff" />
                <Text style={styles.camBtnText}>Buka Kamera & Nilai Gerakan</Text>
              </Pressable>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingHorizontal: 16, paddingTop: 52 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  sub: { fontSize: 14, fontWeight: '600', marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actionText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  card: { backgroundColor: '#1E293B', borderRadius: 14, overflow: 'hidden', marginBottom: 16 },
  thumbWrap: { position: 'relative', width: '100%', height: 190 },
  thumb: { width: '100%', height: '100%' },
  playOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.28)', alignItems: 'center', justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute', right: 10, bottom: 10,
    backgroundColor: 'rgba(0,0,0,0.8)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
  },
  durationText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  info: { padding: 12 },
  title: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  channel: { color: '#94A3B8', fontSize: 12, marginBottom: 10 },
  camBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 10,
  },
  camBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: 'bold' },
});