import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../context/AuthContext';

const BASE_WORKOUTS = [
  'Jogging & Stamina',
  'Jalan Santai Pagi',
  'Lari Marathon Pemula',
  'Pilates Core & Pinggang',
  'Glute Bridge & Squat',
  'Morning Yoga Flow',
  'Zumba Dance Cardio',
  'Hip Thrust & Lunges',
  'Arm Toning Dumbbell',
  'HIIT Fat Burn',
  'Push Up & Chest',
  'Pull Up & Back',
  'Plank & Sixpack Abs',
  'Full Body Stretching',
  'Jump Rope Cardio',
];

const LEVELS = ['Pemula', 'Menengah', 'Lanjutan'];
const TOTAL_ITEMS = 100000;

export default function OlahragaListScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');

  const isFemale = user?.gender === 'Perempuan';
  const accent = isFemale ? '#EC4899' : '#2563EB';

  const indices = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return Array.from({ length: TOTAL_ITEMS }, (_, i) => i);
    }
    const matched: number[] = [];
    for (let i = 0; i < TOTAL_ITEMS && matched.length < 500; i++) {
      const name = `${BASE_WORKOUTS[i % BASE_WORKOUTS.length]} #${i + 1}`;
      if (name.toLowerCase().includes(q)) matched.push(i);
    }
    return matched;
  }, [search]);

  const getItem = (indexVal: number) => {
    const base = BASE_WORKOUTS[indexVal % BASE_WORKOUTS.length];
    const level = LEVELS[indexVal % LEVELS.length];
    const duration = 10 + (indexVal % 6) * 5;
    const calories = 80 + (indexVal % 8) * 35;
    const isOutdoor =
      base.toLowerCase().includes('lari') ||
      base.toLowerCase().includes('jogging') ||
      base.toLowerCase().includes('jalan');
    return {
      id: String(indexVal + 1),
      name: `${base} #${indexVal + 1}`,
      baseName: base,
      level,
      duration,
      calories,
      isOutdoor,
    };
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>100.000+ Pilihan Olahraga</Text>
      <Text style={styles.sub}>
        Pilih Lari/Jalan → Full Maps • Lainnya → Video YouTube
      </Text>

      <TextInput
        style={styles.search}
        placeholder="Cari olahraga (Lari, Jalan, Plank, Yoga)..."
        placeholderTextColor="#64748B"
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={indices}
        keyExtractor={(item) => String(item)}
        initialNumToRender={12}
        maxToRenderPerBatch={15}
        windowSize={7}
        removeClippedSubviews
        renderItem={({ item }) => {
          const w = getItem(item);
          return (
            <Pressable
              style={[styles.card, { borderLeftColor: w.isOutdoor ? '#10B981' : accent }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (w.isOutdoor) {
                  router.push({
                    pathname: '/(tabs)/device',
                    params: {
                      mode: 'nav',
                      workout: w.baseName,
                      runMode: w.baseName.toLowerCase().includes('jalan') ? 'Jalan Santai' : 'Lari',
                    },
                  });
                } else {
                  router.push({
                    pathname: '/(tabs)/youtube',
                    params: { workout: w.baseName },
                  });
                }
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{w.name}</Text>
                <Text style={styles.cardMeta}>
                  {w.level} • {w.duration} mnt • {w.calories} kkal
                </Text>
              </View>
              <Ionicons
                name={w.isOutdoor ? 'map' : 'logo-youtube'}
                size={24}
                color={w.isOutdoor ? '#10B981' : '#EF4444'}
              />
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', paddingHorizontal: 16, paddingTop: 52 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  sub: { fontSize: 13, color: '#94A3B8', marginBottom: 12 },
  search: {
    backgroundColor: '#1E293B',
    color: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#1E293B',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 2 },
  cardMeta: { fontSize: 12, color: '#CBD5E1' },
});