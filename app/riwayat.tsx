import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function RiwayatPage() {
  const router = useRouter();
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, gap: 14 }}
    >
      <Text style={styles.title}>Riwayat Olahraga</Text>
      <View style={styles.card}>
        <Text style={styles.itemTitle}>✓ Full Body Workout #1</Text>
        <Text style={styles.itemSub}>Status: Selesai • 10 menit</Text>
      </View>

      <Pressable
        style={styles.nextBtn}
        onPress={() => router.push("/workout-device")}
      >
        <Text style={styles.nextText}>
          Next: Sensor & Lokasi GPS (Modul 5) →
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0B0E" },
  title: { color: "#F472B6", fontSize: 22, fontWeight: "bold" },
  card: {
    backgroundColor: "#161318",
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAB308",
  },
  itemTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  itemSub: { color: "#A1A1AA", fontSize: 13, marginTop: 4 },
  nextBtn: {
    backgroundColor: "#EAB308",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  nextText: { color: "#0D0B0E", fontWeight: "bold", fontSize: 15 },
});
