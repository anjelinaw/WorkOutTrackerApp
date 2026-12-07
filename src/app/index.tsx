import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Alert,
  Linking,
} from 'react-native';

type MenuTab = 'Workouts' | 'Video' | 'Timer' | 'History' | 'Goals';

interface WorkoutItem {
  id: string;
  name: string;
  emoji: string;
  duration: number;
  youtubeTitle: string;
  youtubeUrl: string;
}

interface HistoryRecord {
  id: string;
  workoutId: string;
  workoutName: string;
  emoji: string;
  durationSeconds: number;
  finishedAt: string;
}

const emojis = ['💪', '🧘🏻‍♀️', '🩰', '🏃🏻‍♀️', '✨', '🔥'];
const names = [
  'Full Body Workout',
  'Morning Stretch',
  'Happy Cardio',
  'Leg Day',
  'Core & Glutes',
  'Power Flow',
];

function createHundredThousandWorkouts(total = 100000): WorkoutItem[] {
  return Array.from({ length: total }, (_, index) => {
    const num = index + 1;
    const baseName = names[index % names.length];
    const query = encodeURIComponent(`${baseName} workout`);
    return {
      id: `w-${num}`,
      name: `${baseName} #${num}`,
      emoji: emojis[index % emojis.length],
      duration: 10 + (index % 25),
      youtubeTitle: `Panduan Video: ${baseName} #${num}`,
      youtubeUrl: `https://www.youtube.com/results?search_query=${query}`,
    };
  });
}

export default function WorkOutTrackerApp() {
  const [activeTab, setActiveTab] = useState<MenuTab>('Workouts');

  // 100.000 data langsung dimuat dan dipertahankan di state
  const [workoutList, setWorkoutList] = useState<WorkoutItem[]>(() =>
    createHundredThousandWorkouts(100000)
  );
  const [selectedId, setSelectedId] = useState('w-1');
  const [seconds, setSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [target, setTarget] = useState('30');
  const [customTarget, setCustomTarget] = useState('');
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  const selectedWorkout = useMemo(
    () => workoutList.find((w) => w.id === selectedId) ?? workoutList[0],
    [workoutList, selectedId]
  );

  const completedWorkoutIds = useMemo(
    () => new Set(history.map((item) => item.workoutId)),
    [history]
  );

  const targetMinutes = Math.max(1, Number(target) || 30);
  const progress = Math.min(
    100,
    Math.round((totalSeconds / 60 / targetMinutes) * 100)
  );

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
      setTotalSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleSelectWorkout = (id: string, goToTimer = false) => {
    setRunning(false);
    setSeconds(0);
    setSelectedId(id);
    if (goToTimer) {
      setActiveTab('Timer');
    }
  };

  const handleFinishWorkout = () => {
    setRunning(false);
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const record: HistoryRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      workoutId: selectedWorkout.id,
      workoutName: selectedWorkout.name,
      emoji: selectedWorkout.emoji,
      durationSeconds: seconds,
      finishedAt: timeLabel,
    };

    setHistory((prev) => [record, ...prev]);
    Alert.alert(
      'Sesi Selesai ✨',
      `${selectedWorkout.name} tercatat (${formatTime(seconds)}).`
    );
    setSeconds(0);
  };

  const handleResetTimer = () => {
    setRunning(false);
    setTotalSeconds((s) => Math.max(0, s - seconds));
    setSeconds(0);
  };

  const handleEnsure100k = () => {
    if (workoutList.length < 100000) {
      setWorkoutList(createHundredThousandWorkouts(100000));
    }
    setSelectedId('w-1');
    Alert.alert(
      '100.000 Data Aktif',
      `Seluruh ${workoutList.length.toLocaleString()} data olahraga tetap tersimpan dan aktif.`
    );
  };

  const handleOpenYoutube = async (url: string, title: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Link Video YouTube', `${title}\n${url}`);
      }
    } catch {
      Alert.alert('Info Video', `${title}\n${url}`);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#0B090C" />

      <View style={styles.topHeader}>
        <View>
          <Text style={styles.brandTag}>★ PINK • BLACK • GOLD EDITION</Text>
          <Text style={styles.brandTitle}>WorkOut Tracker</Text>
        </View>
        <View style={styles.goldBadge}>
          <Text style={styles.goldBadgeText}>{progress}% GOAL</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBarScroll}
        contentContainerStyle={styles.tabBarContent}
      >
        {(
          [
            ['Workouts', '🏋️ Olahraga'],
            ['Video', '▶️ Video YT'],
            ['Timer', '⏱️ Timer'],
            ['History', '📜 Riwayat'],
            ['Goals', '🎯 Daily Goals'],
          ] as [MenuTab, string][]
        ).map(([key, label]) => {
          const isActive = activeTab === key;
          return (
            <TouchableOpacity
              key={key}
              style={[styles.tabPill, isActive && styles.tabPillActive]}
              onPress={() => setActiveTab(key)}
            >
              <Text
                style={[styles.tabPillText, isActive && styles.tabPillTextActive]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {activeTab === 'Workouts' && (
        <FlatList
          data={workoutList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          initialNumToRender={10}
          maxToRenderPerBatch={12}
          windowSize={5}
          ListHeaderComponent={
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Olahraga Tersedia</Text>
              <Text style={styles.sectionSub}>
                Data tersimpan: {workoutList.length.toLocaleString()} item • Terpilih:{' '}
                {selectedWorkout.name}
              </Text>
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.goldBtn} onPress={handleEnsure100k}>
                  <Text style={styles.goldBtnText}>
                    ✓ {workoutList.length.toLocaleString()} Data Terjaga
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.darkOutlineBtn}
                  onPress={() => setActiveTab('Timer')}
                >
                  <Text style={styles.pinkText}>Ke Timer</Text>
                </TouchableOpacity>
              </View>
            </View>
          }
          renderItem={({ item }) => {
            const isSelected = item.id === selectedId;
            const isDone = completedWorkoutIds.has(item.id);

            return (
              <TouchableOpacity
                style={[styles.card, isSelected && styles.cardSelected]}
                onPress={() => handleSelectWorkout(item.id, false)}
                activeOpacity={0.85}
              >
                <View style={styles.iconBox}>
                  <Text style={styles.emojiText}>{item.emoji}</Text>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.cardMeta}>
                    Durasi saran: {item.duration} menit{' '}
                    {isDone ? '• Pernah Selesai' : ''}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.miniGoldChip}
                  onPress={() => handleSelectWorkout(item.id, true)}
                >
                  <Text style={styles.miniGoldChipText}>Mulai</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {activeTab === 'Video' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionHeading}>Video Panduan YouTube</Text>
          <Text style={styles.sectionSub}>
            Buka video referensi latihan di YouTube atau langsung gunakan pada Timer.
          </Text>

          {workoutList.slice(0, 12).map((item) => (
            <View key={item.id} style={styles.videoCard}>
              <View style={styles.videoTopRow}>
                <Text style={styles.emojiText}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.youtubeTitle}</Text>
                  <Text style={styles.goldMetaText}>
                    Kategori: {item.name} • {item.duration} mnt
                  </Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.pinkBtn}
                  onPress={() =>
                    handleOpenYoutube(item.youtubeUrl, item.youtubeTitle)
                  }
                >
                  <Text style={styles.pinkBtnText}>▶️ Tonton di YouTube</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.darkOutlineBtn}
                  onPress={() => handleSelectWorkout(item.id, true)}
                >
                  <Text style={styles.goldText}>Pakai di Timer</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {activeTab === 'Timer' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionHeading}>Workout Timer</Text>
          <Text style={styles.sectionSub}>
            Sesi aktif saat ini: {selectedWorkout.emoji} {selectedWorkout.name}
          </Text>

          <View style={styles.timerBox}>
            <Text style={styles.goldTag}>SESI BERJALAN</Text>
            <Text style={styles.timerWorkoutName}>{selectedWorkout.name}</Text>
            <Text style={styles.timerClock}>{formatTime(seconds)}</Text>
            <Text style={styles.timerStatus}>
              {running ? 'Timer sedang berjalan...' : 'Siap dimulai'}
            </Text>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.goldBtn}
                onPress={() => setRunning((prev) => !prev)}
              >
                <Text style={styles.goldBtnText}>
                  {running ? 'Ⅱ Pause' : '▶ Start'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.darkOutlineBtn}
                onPress={handleResetTimer}
              >
                <Text style={styles.pinkText}>↻ Reset</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.pinkBtnFull}
              onPress={handleFinishWorkout}
            >
              <Text style={styles.pinkBtnText}>
                ✓ Selesaikan & Simpan ke Riwayat
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {activeTab === 'History' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.historyHeaderRow}>
            <View>
              <Text style={styles.sectionHeading}>Riwayat Olahraga</Text>
              <Text style={styles.sectionSub}>
                Total sesi tercatat: {history.length}
              </Text>
            </View>
            {history.length > 0 && (
              <TouchableOpacity
                style={styles.darkOutlineBtn}
                onPress={() => setHistory([])}
              >
                <Text style={styles.pinkText}>Hapus Riwayat</Text>
              </TouchableOpacity>
            )}
          </View>

          {history.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Belum ada riwayat olahraga</Text>
              <Text style={styles.sectionSub}>
                Jalankan fitur Timer lalu tekan "Selesaikan & Simpan ke Riwayat".
              </Text>
            </View>
          ) : (
            history.map((item) => (
              <View key={item.id} style={styles.card}>
                <View style={styles.iconBox}>
                  <Text style={styles.emojiText}>{item.emoji}</Text>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{item.workoutName}</Text>
                  <Text style={styles.goldMetaText}>
                    Durasi: {formatTime(item.durationSeconds)} • Selesai pukul{' '}
                    {item.finishedAt}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {activeTab === 'Goals' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionHeading}>Daily Goals & Target</Text>
          <Text style={styles.sectionSub}>
            Atur target menit latihan harianmu dan pantau pencapaiannya.
          </Text>

          <View style={styles.goalHeroCard}>
            <Text style={styles.goldTag}>TARGET HARIAN</Text>
            <Text style={styles.goalBigNumber}>
              {Math.floor(totalSeconds / 60)} / {targetMinutes} Menit
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.pinkText}>
              Pencapaian: {progress}% • Total waktu: {formatTime(totalSeconds)}
            </Text>
          </View>

          <View style={styles.presetRow}>
            {['15', '30', '45', '60'].map((mins) => {
              const active = target === mins;
              return (
                <TouchableOpacity
                  key={mins}
                  style={[styles.presetChip, active && styles.presetChipActive]}
                  onPress={() => {
                    setTarget(mins);
                    setCustomTarget('');
                  }}
                >
                  <Text
                    style={[
                      styles.presetText,
                      active && styles.presetTextActive,
                    ]}
                  >
                    {mins}m
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.actionRow}>
            <TextInput
              style={styles.customInput}
              value={customTarget}
              onChangeText={(val) => setCustomTarget(val.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              placeholder="Target menit custom (mis. 40)"
              placeholderTextColor="#8B7A88"
            />
            <TouchableOpacity
              style={styles.goldBtn}
              onPress={() => {
                const parsed = Number(customTarget);
                if (parsed > 0) {
                  const clamped = String(Math.min(parsed, 600));
                  setTarget(clamped);
                  setCustomTarget(clamped);
                } else {
                  Alert.alert(
                    'Input Kosong',
                    'Masukkan angka target menit terlebih dahulu.'
                  );
                }
              }}
            >
              <Text style={styles.goldBtnText}>Simpan</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B090C',
    paddingTop: 48,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2B1B26',
  },
  brandTag: {
    color: '#F5C16C',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  brandTitle: {
    color: '#FF7EB6',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 2,
  },
  goldBadge: {
    backgroundColor: '#241C0F',
    borderWidth: 1,
    borderColor: '#D4AF37',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  goldBadgeText: {
    color: '#F5C16C',
    fontSize: 11,
    fontWeight: '800',
  },
  tabBarScroll: {
    maxHeight: 54,
    borderBottomWidth: 1,
    borderBottomColor: '#1E161C',
  },
  tabBarContent: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
    alignItems: 'center',
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#161117',
    borderWidth: 1,
    borderColor: '#2E202B',
  },
  tabPillActive: {
    backgroundColor: '#FF4D94',
    borderColor: '#F5C16C',
  },
  tabPillText: {
    color: '#C7B4C1',
    fontSize: 12,
    fontWeight: '700',
  },
  tabPillTextActive: {
    color: '#0B090C',
    fontWeight: '900',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  sectionBlock: {
    marginBottom: 12,
  },
  sectionHeading: {
    color: '#FF8AC0',
    fontSize: 20,
    fontWeight: '800',
  },
  sectionSub: {
    color: '#B8A6B2',
    fontSize: 12,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  goldBtn: {
    flex: 1,
    backgroundColor: '#E5B84B',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldBtnText: {
    color: '#0B090C',
    fontWeight: '900',
    fontSize: 12,
  },
  pinkBtn: {
    flex: 1,
    backgroundColor: '#FF4D94',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinkBtnFull: {
    width: '100%',
    backgroundColor: '#FF4D94',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#F5C16C',
  },
  pinkBtnText: {
    color: '#0B090C',
    fontWeight: '900',
    fontSize: 13,
  },
  darkOutlineBtn: {
    backgroundColor: '#161117',
    borderWidth: 1,
    borderColor: '#D4AF37',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinkText: {
    color: '#FF8AC0',
    fontWeight: '800',
    fontSize: 12,
  },
  goldText: {
    color: '#F5C16C',
    fontWeight: '800',
    fontSize: 12,
  },
  goldMetaText: {
    color: '#E5B84B',
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151016',
    borderWidth: 1,
    borderColor: '#2B1D28',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  cardSelected: {
    borderColor: '#F5C16C',
    backgroundColor: '#1E141C',
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#261521',
    borderWidth: 1,
    borderColor: '#FF4D94',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 24,
  },
  cardBody: {
    flex: 1,
  },
  cardTitle: {
    color: '#FFF1F7',
    fontSize: 14,
    fontWeight: '800',
  },
  cardMeta: {
    color: '#B8A6B2',
    fontSize: 11,
    marginTop: 4,
  },
  miniGoldChip: {
    backgroundColor: '#261D0E',
    borderWidth: 1,
    borderColor: '#E5B84B',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  miniGoldChipText: {
    color: '#F5C16C',
    fontWeight: '800',
    fontSize: 11,
  },
  videoCard: {
    backgroundColor: '#151016',
    borderWidth: 1,
    borderColor: '#362232',
    borderRadius: 16,
    padding: 14,
  },
  videoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timerBox: {
    backgroundColor: '#151016',
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  goldTag: {
    color: '#F5C16C',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  timerWorkoutName: {
    color: '#FF8AC0',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 8,
  },
  timerClock: {
    color: '#FFF5F9',
    fontSize: 52,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    marginVertical: 14,
  },
  timerStatus: {
    color: '#C7B4C1',
    fontSize: 12,
    marginBottom: 6,
  },
  historyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyBox: {
    backgroundColor: '#151016',
    borderWidth: 1,
    borderColor: '#2B1D28',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#FF8AC0',
    fontSize: 15,
    fontWeight: '800',
  },
  goalHeroCard: {
    backgroundColor: '#151016',
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    borderRadius: 18,
    padding: 18,
    gap: 10,
    marginTop: 6,
  },
  goalBigNumber: {
    color: '#FFF5F9',
    fontSize: 28,
    fontWeight: '900',
  },
  progressTrack: {
    height: 10,
    backgroundColor: '#291B26',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF4D94',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    flex: 1,
    backgroundColor: '#151016',
    borderWidth: 1,
    borderColor: '#2E202B',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  presetChipActive: {
    backgroundColor: '#2A200E',
    borderColor: '#F5C16C',
  },
  presetText: {
    color: '#C7B4C1',
    fontWeight: '800',
    fontSize: 13,
  },
  presetTextActive: {
    color: '#F5C16C',
  },
  customInput: {
    flex: 1,
    backgroundColor: '#151016',
    borderWidth: 1,
    borderColor: '#362232',
    borderRadius: 12,
    paddingHorizontal: 14,
    color: '#FFF5F9',
    fontSize: 13,
  },
});