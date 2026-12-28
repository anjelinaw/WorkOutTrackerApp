import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const listOlahraga = [
  { id: "1", name: "Full Body Workout #1", durasi: "10 menit" },
  { id: "2", name: "Morning Stretch #2", durasi: "11 menit" },
  { id: "3", name: "Happy Cardio #3", durasi: "12 menit" },
  { id: "4", name: "Leg Day #4", durasi: "13 menit" },
];

export default function OlahragaPage() {
  const router = useRouter();
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, gap: 12 }}
    >
      <Text style={styles.title}>Olahraga Tersedia</Text>
      {listOlahraga.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.itemTitle}>{item.name}</Text>
          <Text style={styles.itemSub}>Durasi saran: {item.durasi}</Text>
        </View>
      ))}
      <Pressable style={styles.nextBtn} onPress={() => router.push("/video")}>
        <Text style={styles.nextText}>Next: Video Panduan YouTube →</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0B0E" },
  title: {
    color: "#F472B6",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 6,
  },
  card: {
    backgroundColor: "#161318",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAB308",
  },
  itemTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  itemSub: { color: "#A1A1AA", fontSize: 13, marginTop: 4 },
  nextBtn: {
    backgroundColor: "#F472B6",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  nextText: { color: "#0D0B0E", fontWeight: "bold", fontSize: 15 },
});
