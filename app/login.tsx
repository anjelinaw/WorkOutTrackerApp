import React, { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../lib/theme";
import { useApp, Gender } from "../lib/store";

const GENDER_EXERCISES: Record<Gender, string[]> = {
  "Laki-laki": ["Lari", "Jalan Santai", "Push Up", "Pull Up", "HIIT", "Squat Jump"],
  "Perempuan": ["Pilates", "Yoga", "Zumba", "Jalan Santai", "Lari", "Squat"],
};

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useApp();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; gender?: string }>({});

  function switchMode(target: "login" | "register") {
    setMode(target);
    setErrors({});
  }

  function handleSubmit() {
    const newErr: typeof errors = {};
    if (!name.trim()) newErr.name = "Nama harus diisi";
    if (mode === "register") {
      if (!email.trim()) newErr.email = "Email harus diisi";
      else if (!email.includes("@")) newErr.email = "Format email tidak valid";
      if (!gender) newErr.gender = "Pilih gender terlebih dahulu";
    }
    if (!password.trim()) newErr.password = "Password harus diisi";

    setErrors(newErr);
    if (Object.keys(newErr).length > 0) return;

    login(
      name.trim(),
      email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, "")}@fittrack.id`,
      (gender as Gender) || "Laki-laki"
    );
    router.replace("/");
  }

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <Text style={s.brand}>FITTRACK</Text>
      <Text style={s.title}>{mode === "login" ? "Masuk ke Akun" : "Buat Akun Baru"}</Text>
      <Text style={s.sub}>
        {mode === "login"
          ? "Lanjutkan target latihan harianmu hari ini."
          : "Pilih gender untuk melihat olahraga yang sesuai denganmu."}
      </Text>

      <View style={s.card}>
        <View style={s.tabWrap}>
          <Pressable style={[s.tab, mode === "login" && s.tabActive]} onPress={() => switchMode("login")}>
            <Text style={[s.tabTxt, mode === "login" && s.tabTxtActive]}>Login</Text>
          </Pressable>
          <Pressable style={[s.tab, mode === "register" && s.tabActive]} onPress={() => switchMode("register")}>
            <Text style={[s.tabTxt, mode === "register" && s.tabTxtActive]}>Register</Text>
          </Pressable>
        </View>

        <Text style={s.label}>Nama</Text>
        <TextInput
          style={[s.input, errors.name && s.inputErr]}
          placeholder="Masukkan nama"
          placeholderTextColor={COLORS.muted}
          value={name}
          onChangeText={(v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })); }}
        />
        {errors.name && <Text style={s.errTxt}>{errors.name}</Text>}

        {mode === "register" && (
          <>
            <Text style={s.label}>Email</Text>
            <TextInput
              style={[s.input, errors.email && s.inputErr]}
              placeholder="nama@email.com"
              placeholderTextColor={COLORS.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: undefined })); }}
            />
            {errors.email && <Text style={s.errTxt}>{errors.email}</Text>}

            <Text style={s.label}>Gender</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {(["Laki-laki", "Perempuan"] as Gender[]).map((g) => (
                <Pressable
                  key={g}
                  style={[s.genderBtn, gender === g && s.genderActive]}
                  onPress={() => { setGender(g); setErrors((e) => ({ ...e, gender: undefined })); }}
                >
                  <Text style={[s.genderTxt, gender === g && s.genderTxtActive]}>{g}</Text>
                </Pressable>
              ))}
            </View>
            {errors.gender && <Text style={s.errTxt}>{errors.gender}</Text>}

            {gender !== "" && (
              <View style={s.previewBox}>
                <Text style={s.previewTitle}>Olahraga khusus {gender}:</Text>
                <View style={s.chipWrap}>
                  {GENDER_EXERCISES[gender].map((item) => (
                    <View key={item} style={s.chip}>
                      <Text style={s.chipTxt}>{item}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}

        <Text style={s.label}>Password</Text>
        <TextInput
          style={[s.input, errors.password && s.inputErr]}
          placeholder="Masukkan password"
          placeholderTextColor={COLORS.muted}
          secureTextEntry
          value={password}
          onChangeText={(v) => { setPassword(v); setErrors((e) => ({ ...e, password: undefined })); }}
        />
        {errors.password && <Text style={s.errTxt}>{errors.password}</Text>}

        <Pressable style={s.btnPrimary} onPress={handleSubmit}>
          <Text style={s.btnTxt}>{mode === "login" ? "Masuk →" : "Daftar & Lanjut →"}</Text>
        </Pressable>

        <Pressable style={{ marginTop: 14, alignItems: "center" }} onPress={() => switchMode(mode === "login" ? "register" : "login")}>
          <Text style={{ color: COLORS.muted, fontSize: 13 }}>
            {mode === "login" ? "Belum punya akun? " : "Sudah punya akun? "}
            <Text style={{ color: COLORS.primary, fontWeight: "700" }}>
              {mode === "login" ? "Register" : "Login"}
            </Text>
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 22, backgroundColor: COLORS.bg },
  brand: { color: COLORS.primary, fontWeight: "900", letterSpacing: 2.5, fontSize: 13, marginBottom: 6 },
  title: { color: COLORS.text, fontSize: 30, fontWeight: "800", marginBottom: 6 },
  sub: { color: COLORS.muted, fontSize: 14, marginBottom: 20 },
  card: { backgroundColor: COLORS.card, padding: 20, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border },
  tabWrap: { flexDirection: "row", backgroundColor: COLORS.bg, padding: 4, borderRadius: 12, marginBottom: 10 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center" },
  tabActive: { backgroundColor: COLORS.cardAlt },
  tabTxt: { color: COLORS.muted, fontWeight: "700" },
  tabTxtActive: { color: COLORS.white },
  label: { color: COLORS.text, fontWeight: "600", marginBottom: 6, marginTop: 12, fontSize: 13 },
  input: { backgroundColor: COLORS.bg, color: COLORS.text, padding: 13, borderRadius: 11, borderWidth: 1, borderColor: COLORS.border },
  inputErr: { borderColor: COLORS.danger, backgroundColor: COLORS.dangerSoft },
  errTxt: { color: COLORS.danger, fontSize: 12, marginTop: 4, fontWeight: "600" },
  genderBtn: { flex: 1, paddingVertical: 11, borderRadius: 11, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg, alignItems: "center" },
  genderActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  genderTxt: { color: COLORS.muted, fontWeight: "600" },
  genderTxtActive: { color: COLORS.primary, fontWeight: "700" },
  previewBox: { marginTop: 12, backgroundColor: COLORS.bg, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  previewTitle: { color: COLORS.text, fontSize: 12, fontWeight: "700", marginBottom: 8 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { backgroundColor: COLORS.cardAlt, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  chipTxt: { color: COLORS.primary, fontSize: 11, fontWeight: "700" },
  btnPrimary: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 12, alignItems: "center", marginTop: 22 },
  btnTxt: { color: COLORS.white, fontWeight: "800", fontSize: 15 },
});
