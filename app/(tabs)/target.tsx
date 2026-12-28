import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

interface HistoryItem {
  id: string;
  date: string;
  workoutName: string;
  duration: number;
  calories: number;
}

const GOALS = [
  { id: 'lose', label: 'Turunin Berat Badan', icon: 'trending-down' as const },
  { id: 'gain', label: 'Naikin Berat Badan', icon: 'trending-up' as const },
  { id: 'fit', label: 'Jaga Kebugaran', icon: 'heart' as const },
  { id: 'tone', label: 'Bentuk & Kencangkan Otot', icon: 'barbell' as const },
];

const DAILY_HISTORY: HistoryItem[] = [
  { id: 'h1', date: 'Hari Ini', workoutName: 'Pilates Core & Pinggang', duration: 20, calories: 140 },
  { id: 'h2', date: 'Kemarin', workoutName: 'Zumba / Dance Cardio', duration: 30, calories: 280 },
  { id: 'h3', date: '2 Hari Lalu', workoutName: 'Morning Yoga Flow', duration: 25, calories: 110 },
];

export default function TargetCapaianScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedGoal, setSelectedGoal] = useState('lose');

  const isFemale = user?.gender === 'Perempuan';
  const accent = isFemale ? '#EC4899' : '#2563EB';

  const totalMinutes = DAILY_HISTORY.reduce((sum, item) => sum + item.duration, 0);
  const totalCalories = DAILY_HISTORY.reduce((sum, item) => sum + item.calories, 0);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Pojok kiri atas: Akun & Nama */}
        <View style={styles.profileRow}>
          <View style={[styles.avatar, { backgroundColor: accent }]}>
            <Ionicons name="person" size={24} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.userName}>{user?.name || 'Pengguna'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'akun@email.com'}</Text>
          </View>
        </View>

        <Text style={styles.pageTitle}>Capaian Kebugaran</Text>
        <Text style={styles.subTitle}>Pilih target utama kamu hari ini:</Text>

        <View style={styles.goalGrid}>
          {GOALS.map((goal) => {
            const active = selectedGoal === goal.id;
            return (
              <Pressable
                key={goal.id}
                style={[styles.goalCard, active && { backgroundColor: accent, borderColor: accent }]}
                onPress={() => setSelectedGoal(goal.id)}
              >
                <Ionicons name={goal.icon} size={20} color={active ? '#FFFFFF' : '#CBD5E1'} />
                <Text style={[styles.goalText, active && { color: '#FFFFFF' }]}>{goal.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Ionicons name="time-outline" size={22} color={accent} />
            <Text style={styles.summaryValue}>{totalMinutes} mnt</Text>
            <Text style={styles.summaryLabel}>Total Waktu</Text>
          </View>
          <View style={styles.summaryCard}>
            <Ionicons name="flame-outline" size={22} color="#F59E0B" />
            <Text style={styles.summaryValue}>{totalCalories} kkal</Text>
            <Text style={styles.summaryLabel}>Kalori Tercapai</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Target Capaian & Histori Olahraga</Text>

        {DAILY_HISTORY.map((item) => (
          <View key={item.id} style={[styles.historyCard, { borderLeftColor: accent }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.historyDate, { color: accent }]}>{item.date}</Text>
              <Text style={styles.historyTitle}>{item.workoutName}</Text>
              <Text style={styles.historyMeta}>
                Waktu: {item.duration} menit • Kalori: {item.calories} kkal
              </Text>
            </View>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          </View>
        ))}
      </ScrollView>

      {/* Tombol Next Panah Kecil di Kanan Bawah */}
      <Pressable
        style={[styles.nextFab, { backgroundColor: accent }]}
        onPress={() => router.push('/(tabs)')}
      >
        <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F172A' },
  container: { padding: 20, paddingTop: 52, paddingBottom: 100 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  userEmail: { fontSize: 12, color: '#94A3B8' },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  subTitle: { fontSize: 14, color: '#94A3B8', marginBottom: 14 },
  goalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  goalCard: {
    width: '48%',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goalText: { color: '#E2E8F0', fontSize: 13, fontWeight: '600', flex: 1 },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  summaryCard: { flex: 1, backgroundColor: '#1E293B', borderRadius: 14, padding: 16, alignItems: 'center', gap: 4 },
  summaryValue: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  summaryLabel: { fontSize: 12, color: '#94A3B8' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#F8FAFC', marginBottom: 12 },
  historyCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyDate: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  historyTitle: { fontSize: 15, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4 },
  historyMeta: { fontSize: 12, color: '#CBD5E1' },
  nextFab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
});