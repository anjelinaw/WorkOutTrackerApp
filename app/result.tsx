import React, { useEffect, useRef } from "react";
import { View, Text, Pressable, Animated, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../lib/theme";
import { useApp } from "../lib/store";

export default function ResultScreen() {
  const router = useRouter();
  const { user, goal, targetKcal, doneWorkouts, logout } = useApp();

  const totalKcal = doneWorkouts.reduce((sum, w) => sum + w.kcal, 0);
  const reached = totalKcal >= targetKcal;

  const bounce = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(bounce, { toValue: -18, duration: reached ? 380 : 650, useNativeDriver: true }),
          Animated.timing(bounce, { toValue: 0, duration: reached ? 380 : 650, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(tilt, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.timing(tilt, { toValue: -1, duration: 500, useNativeDriver: true }),
          Animated.timing(tilt, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, [bounce, tilt, reached]);

  const rotate = tilt.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ["-8deg", "0deg", "8deg"],
  });

  return (
    <View style={s.container}>
      {/* Karakter Animasi Lucu */}
      <Animated.View style={[s.characterWrap, { transform: [{ translateY: bounce }, { rotate }] }]}>
        {/* Telinga */}
        <View style={s.earsRow}>
          <View style={[s.ear, { backgroundColor: reached ? COLORS.primary : COLORS.cardAlt }]} />
          <View style={[s.ear, { backgroundColor: reached ? COLORS.primary : COLORS.cardAlt }]} />
        </View>
        {/* Kepala / Badan Karakter */}
        <View style={[s.head, { backgroundColor: reached ? COLORS.primary : "#27272A", borderColor: COLORS.primary }]}>
          <View style={s.eyesRow}>
            <View style={s.eye}><View style={s.pupil} /></View>
            <View style={s.eye}><View style={s.pupil} /></View>
          </View>
          <View style={s.cheeksRow}>
            <View style={s.cheek} />
            <View style={s.cheek} />
          </View>
          {/* Mulut: Senyum lebar kalau tercapai, senyum manis kalau belum */}
          <View style={reached ? s.smileBig : s.smileSmall} />
        </View>
        {/* Tangan */}
        <View style={s.handsRow}>
          <View style={[s.hand, { transform: [{ rotate: reached ? "-35deg" : "10deg" }] }]} />
          <View style={[s.hand, { transform: [{ rotate: reached ? "35deg" : "-10deg" }] }]} />
        </View>
      </Animated.View>

      <Text style={s.title}>
        {reached
          ? `Selamat! Target "${goal}" Tercapai!`
          : `Tetap Semangat, ${user?.name || "Kamu"}!`}
      </Text>
      <Text style={s.subtitle}>
        {reached
          ? `Hebat banget ${user?.name || ""}! Kamu sudah membakar ${totalKcal} dari ${targetKcal} kkal hari ini.`
          : `Belum tercapai tidak apa-apa! Kamu baru membakar ${totalKcal} dari ${targetKcal} kkal. Sedikit lagi pasti bisa!`}
      </Text>

      <Pressable style={s.homeBtn} onPress={() => router.replace("/")}>
        <Text style={s.homeTxt}>← Kembali ke Profil & Target</Text>
      </Pressable>

      <Pressable
        style={s.logoutBtn}
        onPress={() => {
          logout();
          router.replace("/login");
        }}
      >
        <Text style={s.logoutTxt}>Logout</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center", padding: 24 },
  characterWrap: { alignItems: "center", marginBottom: 28 },
  earsRow: { flexDirection: "row", gap: 46, marginBottom: -14, zIndex: 1 },
  ear: { width: 28, height: 28, borderRadius: 14, borderWidth: 3, borderColor: COLORS.primary },
  head: {
    width: 132,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  eyesRow: { flexDirection: "row", gap: 28, marginTop: 6 },
  eye: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  pupil: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#09090B" },
  cheeksRow: { flexDirection: "row", gap: 56, marginTop: 4 },
  cheek: { width: 16, height: 9, borderRadius: 5, backgroundColor: "rgba(255,107,74,0.45)" },
  smileBig: { width: 34, height: 18, borderBottomLeftRadius: 20, borderBottomRightRadius: 20, backgroundColor: "#09090B", marginTop: 4 },
  smileSmall: { width: 24, height: 10, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, borderWidth: 3, borderTopWidth: 0, borderColor: "#FFFFFF", marginTop: 4 },
  handsRow: { flexDirection: "row", gap: 112, marginTop: -56 },
  hand: { width: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.primary },
  title: { color: COLORS.text, fontSize: 24, fontWeight: "800", textAlign: "center", marginBottom: 10 },
  subtitle: { color: COLORS.muted, fontSize: 15, textAlign: "center", lineHeight: 22, marginBottom: 30 },
  homeBtn: { width: "100%", backgroundColor: COLORS.primary, padding: 15, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  homeTxt: { color: COLORS.white, fontWeight: "800", fontSize: 15 },
  logoutBtn: { width: "100%", padding: 15, borderRadius: 12, alignItems: "center", borderWidth: 1, borderColor: COLORS.danger },
  logoutTxt: { color: COLORS.danger, fontWeight: "800", fontSize: 15 },
});
