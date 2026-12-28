import React, { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "../lib/theme";

export default function TimerScreen() {
  const router = useRouter();
  const { workout } = useLocalSearchParams<{ workout?: string }>();
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <View style={s.container}>
      <Text style={s.badge}>SESI LATIHAN</Text>
      <Text style={s.title}>{workout || "Workout"}</Text>

      <View style={s.circle}>
        <Text style={s.time}>
          {mins}:{secs}
        </Text>
      </View>

      <View style={s.row}>
        <Pressable
          style={[s.btn, { backgroundColor: running ? COLORS.amber : COLORS.primary }]}
          onPress={() => setRunning((r) => !r)}
        >
          <Text style={s.btnTxt}>{running ? "Pause" : "Mulai"}</Text>
        </Pressable>
        <Pressable
          style={[s.btn, { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border }]}
          onPress={() => {
            setRunning(false);
            setSeconds(0);
          }}
        >
          <Text style={[s.btnTxt, { color: COLORS.text }]}>Reset</Text>
        </Pressable>
      </View>

      <Pressable style={s.camLink} onPress={() => router.push("/camera")}>
        <Text style={{ color: COLORS.secondary, fontWeight: "bold" }}>📷 Buka Kamera Gerakan</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center", padding: 20 },
  badge: { color: COLORS.primary, fontWeight: "bold", letterSpacing: 2, marginBottom: 4 },
  title: { color: COLORS.text, fontSize: 28, fontWeight: "bold", marginBottom: 28 },
  circle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 6,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  time: { color: COLORS.text, fontSize: 48, fontWeight: "bold" },
  row: { flexDirection: "row", gap: 12, width: "100%" },
  btn: { flex: 1, padding: 15, borderRadius: 12, alignItems: "center" },
  btnTxt: { color: COLORS.bg, fontWeight: "bold", fontSize: 16 },
  camLink: { marginTop: 24, padding: 12 },
});
