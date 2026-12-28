import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "../lib/theme";

export default function CameraScreen() {
  const router = useRouter();
  const { workout } = useLocalSearchParams<{ workout?: string }>();
  const [facing, setFacing] = useState<"back" | "front">("front");
  const [aligned, setAligned] = useState<boolean | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  if (!permission) {
    return <View style={s.center}><Text style={{ color: COLORS.text }}>Memuat kamera...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={s.center}>
        <Text style={s.txt}>Izinkan akses kamera untuk memeriksa gaya {workout || "olahraga"}.</Text>
        <Pressable style={s.btn} onPress={requestPermission}>
          <Text style={s.btnTxt}>Izinkan Kamera</Text>
        </Pressable>
      </View>
    );
  }

  const lineColor = aligned === null ? "rgba(255,255,255,0.65)" : aligned ? "#22C55E" : "#FF4D4F";

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View style={{ flex: 1, position: "relative" }}>
        <CameraView style={{ flex: 1 }} facing={facing} />

        {/* Overlay Garis Deteksi Gaya / Postur */}
        <View pointerEvents="none" style={s.overlay}>
          {/* Garis tengah vertikal (tulang punggung / keseimbangan) */}
          <View style={[s.centerLine, { backgroundColor: lineColor }]} />
          {/* Garis bahu */}
          <View style={[s.hLine, { top: "28%", width: "62%", borderColor: lineColor }]} />
          {/* Garis pinggul */}
          <View style={[s.hLine, { top: "52%", width: "54%", borderColor: lineColor }]} />
          {/* Garis lutut */}
          <View style={[s.hLine, { top: "74%", width: "48%", borderColor: lineColor }]} />

          {/* Status postur */}
          <View style={[s.badge, { borderColor: lineColor }]}>
            <Text style={[s.badgeTxt, { color: lineColor }]}>
              {aligned === null
                ? `Sejajarkan tubuh di garis (${workout || "Olahraga"})`
                : aligned
                ? "Postur Benar & Sejajar!"
                : "Postur Kurang Lurus — Perbaiki Posisi"}
            </Text>
          </View>
        </View>
      </View>

      <View style={s.controls}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            style={[s.btn, { flex: 1, backgroundColor: COLORS.primary }]}
            onPress={() => setAligned((prev) => (prev === true ? false : true))}
          >
            <Text style={s.btnTxt}>
              {aligned === true ? "Cek Ulang Gaya" : "Cek Postur Gaya"}
            </Text>
          </Pressable>
          <Pressable
            style={[s.btn, { flex: 1, backgroundColor: COLORS.cardAlt, borderWidth: 1, borderColor: COLORS.border }]}
            onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}
          >
            <Text style={{ color: COLORS.text, fontWeight: "700" }}>
              Kamera {facing === "front" ? "Depan" : "Belakang"}
            </Text>
          </Pressable>
        </View>

        <Pressable style={s.backBtn} onPress={() => router.back()}>
          <Text style={{ color: COLORS.text, fontWeight: "800" }}>← Kembali ke Tutorial</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: COLORS.bg },
  txt: { color: COLORS.text, textAlign: "center", marginBottom: 16, fontSize: 15 },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  centerLine: { position: "absolute", width: 2, height: "72%", top: "14%" },
  hLine: { position: "absolute", borderTopWidth: 2, borderStyle: "dashed" },
  badge: {
    position: "absolute",
    top: 20,
    backgroundColor: "rgba(9,9,11,0.75)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  badgeTxt: { fontWeight: "700", fontSize: 12 },
  controls: { padding: 14, backgroundColor: COLORS.card, borderTopWidth: 1, borderColor: COLORS.border, gap: 10 },
  btn: { padding: 13, borderRadius: 12, alignItems: "center" },
  btnTxt: { color: COLORS.white, fontWeight: "800", fontSize: 14 },
  backBtn: { backgroundColor: COLORS.bg, padding: 12, borderRadius: 12, alignItems: "center", borderWidth: 1, borderColor: COLORS.border },
});
