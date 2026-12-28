import React, { useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Image, Linking } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "../lib/theme";
import { useApp } from "../lib/store";

type VideoItem = { id: string; title: string; channel: string };

const VIDEO_MAP: Record<string, VideoItem[]> = {
  lari: [
    { id: "brFHyOtTwH4", title: "Teknik Lari yang Benar untuk Pemula", channel: "Global Triathlon Network" },
    { id: "_kGESn8ArrU", title: "Cara Lari Jogging Biar Tidak Cepat Lelah", channel: "Fitness Guide" },
  ],
  jalan: [
    { id: "njeZ29umqVE", title: "Jalan Kaki 30 Menit Bakar Kalori", channel: "Walk at Home" },
    { id: "enYITYwvPAQ", title: "Teknik Jalan Santai & Postur yang Benar", channel: "Healthy Walk" },
  ],
  yoga: [
    { id: "v7AYKMP6rOE", title: "Yoga untuk Pemula 20 Menit", channel: "Yoga With Adriene" },
    { id: "sTANio_2E0Q", title: "Morning Yoga Stretch & Relaksasi", channel: "Yoga With Kassandra" },
  ],
  pilates: [
    { id: "C2HX2pNbUCM", title: "Pilates Pemula Full Body 20 Menit", channel: "Move With Nicole" },
    { id: "K56Z12XNQ5c", title: "Latihan Pilates Core & Perut", channel: "Lottie Murphy" },
  ],
  push: [
    { id: "IODxDxX7oi4", title: "Teknik Push Up yang Benar untuk Pemula", channel: "Calisthenicmovement" },
    { id: "_l3ySVKYVJ8", title: "Cara Push Up Agar Otot Dada Maksimal", channel: "FitnessFAQs" },
  ],
  pull: [
    { id: "eGo4IYlbE5g", title: "Cara Pull Up yang Benar dari Nol", channel: "Calisthenicmovement" },
  ],
  squat: [
    { id: "aclHkVaku9U", title: "Tutorial Squat yang Benar & Aman", channel: "Bowflex" },
    { id: "YaXPRqUwItQ", title: "Kesalahan Umum Saat Melakukan Squat", channel: "Fitness Guide" },
  ],
  plank: [
    { id: "ASdvN_XEl_c", title: "Cara Plank yang Benar untuk Otot Core", channel: "ScottHermanFitness" },
  ],
  zumba: [
    { id: "8DZktowZo_k", title: "Zumba Cardio Bakar Lemak Seru", channel: "Zumba Fitness" },
  ],
  hiit: [
    { id: "ml6cT4AZdqI", title: "HIIT Cardio 20 Menit Tanpa Alat", channel: "SELF" },
  ],
  skipping: [
    { id: "FJmRQ5iTXKE", title: "Tutorial Skipping / Lompat Tali Pemula", channel: "Jump Rope Dudes" },
  ],
  sit: [
    { id: "jDwoBqPH0jk", title: "Cara Sit Up yang Benar Tanpa Sakit Leher", channel: "Howcast" },
  ],
};

function getVideosForWorkout(name: string): VideoItem[] {
  const low = name.toLowerCase();
  const key = Object.keys(VIDEO_MAP).find((k) => low.includes(k));
  if (key) return VIDEO_MAP[key];
  return VIDEO_MAP.yoga;
}

const PRESET_MINS = [10, 15, 20, 30];

export default function SessionScreen() {
  const router = useRouter();
  const { addWorkout } = useApp();
  const params = useLocalSearchParams<{ workout?: string; kcal?: string; minutes?: string }>();
  const workout = params.workout || "Yoga";
  const kcal = Number(params.kcal || 180);
  const idealMinutes = Number(params.minutes || 20);

  const low = workout.toLowerCase();
  const isOutdoor = low.includes("lari") || low.includes("jalan");
  const needsCamera = !isOutdoor; // Kamera muncul untuk semua olahraga yang pakai gaya & pemanasan

  const videos = getVideosForWorkout(workout);

  const [selectedMin, setSelectedMin] = useState(idealMinutes);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [usedYt, setUsedYt] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  function handleNext() {
    setRunning(false);
    const minsDone = Math.max(1, Math.round(seconds / 60));
    addWorkout({
      name: workout,
      kcal,
      minutesDone: minsDone,
      idealMinutes,
      youtubeUrl: usedYt,
    });
    router.push("/result");
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <Text style={s.title}>{workout}</Text>
      <Text style={s.sub}>Target baik: {idealMinutes} menit • Estimasi {kcal} kkal</Text>

      {/* Stopwatch Bulat */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Stopwatch / Timer</Text>
        <View style={s.presetRow}>
          {PRESET_MINS.map((m) => (
            <Pressable
              key={m}
              style={[s.presetBtn, selectedMin === m && s.presetActive]}
              onPress={() => {
                setSelectedMin(m);
                setSeconds(0);
                setRunning(false);
              }}
            >
              <Text style={[s.presetTxt, selectedMin === m && { color: COLORS.white }]}>{m} mnt</Text>
            </Pressable>
          ))}
        </View>

        <View style={s.circle}>
          <Text style={s.timer}>{mm}:{ss}</Text>
          <Text style={s.targetLbl}>Target {selectedMin}:00</Text>
        </View>

        <View style={{ flexDirection: "row", gap: 10, width: "100%" }}>
          <Pressable style={[s.btnPrimary, { flex: 1 }]} onPress={() => setRunning((r) => !r)}>
            <Text style={s.btnTxt}>{running ? "Pause" : "Start"}</Text>
          </Pressable>
          <Pressable style={[s.btnGhost, { flex: 1 }]} onPress={() => { setRunning(false); setSeconds(0); }}>
            <Text style={{ color: COLORS.text, fontWeight: "700" }}>Reset</Text>
          </Pressable>
        </View>
      </View>

      {/* Navigasi khusus Lari & Jalan */}
      {isOutdoor && (
        <Pressable
          style={[s.btnPrimary, { marginBottom: 12 }]}
          onPress={() => router.push({ pathname: "/navigasi", params: { workout } })}
        >
          <Text style={s.btnTxt}>Buka Navigasi & Track GPS ({workout})</Text>
        </Pressable>
      )}

      {/* Kamera khusus olahraga gaya & pemanasan */}
      {needsCamera && (
        <Pressable
          style={[s.btnPrimary, { marginBottom: 12 }]}
          onPress={() => router.push({ pathname: "/camera", params: { workout } })}
        >
          <Text style={s.btnTxt}>Buka Kamera Deteksi Gaya ({workout})</Text>
        </Pressable>
      )}

      {/* Pilihan Video YouTube Dinamis */}
      <Text style={s.cardTitle}>Video Tutorial YouTube ({workout})</Text>
      {videos.map((v) => {
        const url = `https://www.youtube.com/watch?v=${v.id}`;
        const thumb = `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`;
        return (
          <Pressable
            key={v.id}
            style={s.ytCard}
            onPress={() => {
              setUsedYt(url);
              Linking.openURL(url);
            }}
          >
            <Image source={{ uri: thumb }} style={s.thumb} />
            <View style={{ padding: 12 }}>
              <Text style={s.ytTitle}>{v.title}</Text>
              <Text style={s.ytChannel}>{v.channel} • Ketuk untuk buka YouTube</Text>
            </View>
          </Pressable>
        );
      })}

      {/* Panah Back / Next */}
      <View style={s.navRow}>
        <Pressable style={s.arrowBack} onPress={() => router.back()}>
          <Text style={{ color: COLORS.text, fontWeight: "800", fontSize: 16 }}>←</Text>
        </Pressable>
        <Pressable style={s.arrowNext} onPress={handleNext}>
          <Text style={{ color: COLORS.white, fontWeight: "800", fontSize: 16 }}>Lihat Hasil Target →</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  title: { color: COLORS.text, fontSize: 28, fontWeight: "800" },
  sub: { color: COLORS.muted, marginBottom: 14 },
  card: { backgroundColor: COLORS.card, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, marginBottom: 12, alignItems: "center" },
  cardTitle: { color: COLORS.text, fontWeight: "800", fontSize: 16, marginBottom: 10, alignSelf: "flex-start" },
  presetRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  presetBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg },
  presetActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  presetTxt: { color: COLORS.muted, fontWeight: "700", fontSize: 12 },
  circle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 6,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  timer: { color: COLORS.white, fontSize: 42, fontWeight: "800" },
  targetLbl: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  btnPrimary: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 12, alignItems: "center", width: "100%" },
  btnTxt: { color: COLORS.white, fontWeight: "800" },
  btnGhost: { backgroundColor: COLORS.cardAlt, padding: 14, borderRadius: 12, alignItems: "center", borderWidth: 1, borderColor: COLORS.border },
  ytCard: { backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden", marginBottom: 12 },
  thumb: { width: "100%", height: 180, backgroundColor: "#1E1E22" },
  ytTitle: { color: COLORS.text, fontWeight: "700", fontSize: 15 },
  ytChannel: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  navRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  arrowBack: { backgroundColor: COLORS.cardAlt, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 22, alignItems: "center" },
  arrowNext: { flex: 1, backgroundColor: COLORS.primary, padding: 15, borderRadius: 12, alignItems: "center" },
});
