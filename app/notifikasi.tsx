import React, { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Switch, Alert } from "react-native";
import { COLORS } from "../lib/theme";
import { isDailyReminderEnabled, setDailyReminder, sendInstantNotification } from "../lib/notifications";

export default function NotifikasiScreen() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    isDailyReminderEnabled().then(setOn).catch(() => {}); 
  }, []);

  const toggle = async (val: boolean) => {
    const active = await setDailyReminder(val, 7, 0).catch(() => false);
    setOn(active);
    Alert.alert(active ? "Aktif" : "Nonaktif", active ? "Pengingat pukul 05:00 WIB." : "Pengingat dibatalkan.");
  };

  return (
    <View style={s.c}>
      <Text style={s.t}>Pengingat Olahraga</Text>

      <View style={s.card}>
        <Text style={s.lbl}>Pengingat Harian (05:00)</Text>
        <Switch value={on} onValueChange={toggle} trackColor={{ true: COLORS.primary }} />
      </View>

      <Pressable
        style={s.btn}
        onPress={() => sendInstantNotification("Waktunya Olahraga!", "Ketuk untuk memulai.", "/data")}
      >
        <Text style={s.btnTxt}>Tes Notifikasi</Text>
      </Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: COLORS.bg, padding: 16, gap: 12 },
  t: { color: COLORS.text, fontSize: 22, fontWeight: "800" },
  card: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: COLORS.card, padding: 16, borderRadius: 12 },
  lbl: { color: COLORS.text, fontWeight: "700" },
  btn: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 12, alignItems: "center" },
  btnTxt: { color: "#fff", fontWeight: "800" },
});