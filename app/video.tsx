import { useRouter } from "expo-router";
import {
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const videos = [
  {
    id: "1",
    title: "Panduan Video: Full Body Workout #1",
    url: "https://www.youtube.com/results?search_query=full+body+workout+10+min",
  },
  {
    id: "2",
    title: "Panduan Video: Morning Stretch #2",
    url: "https://www.youtube.com/results?search_query=morning+stretch+10+min",
  },
  {
    id: "3",
    title: "Panduan Video: Happy Cardio #3",
    url: "https://www.youtube.com/results?search_query=cardio+workout+12+min",
  },
];

export default function VideoPage() {
  const router = useRouter();
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, gap: 12 }}
    >
      <Text style={styles.title}>Video Panduan YouTube</Text>
      {videos.map((v) => (
        <View key={v.id} style={styles.card}>
          <Text style={styles.itemTitle}>{v.title}</Text>
          <Pressable
            style={styles.ytBtn}
            onPress={() => Linking.openURL(v.url)}
          >
            <Text style={styles.ytText}>▶ Tonton di YouTube</Text>
          </Pressable>
        </View>
      ))}
      <Pressable style={styles.nextBtn} onPress={() => router.push("/timer")}>
        <Text style={styles.nextText}>Next: Workout Timer →</Text>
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
    borderColor: "#3F3F46",
    gap: 10,
  },
  itemTitle: { color: "#EAB308", fontSize: 15, fontWeight: "bold" },
  ytBtn: {
    backgroundColor: "#F472B6",
    padding: 11,
    borderRadius: 8,
    alignItems: "center",
  },
  ytText: { color: "#0D0B0E", fontWeight: "bold" },
  nextBtn: {
    backgroundColor: "#EAB308",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  nextText: { color: "#0D0B0E", fontWeight: "bold", fontSize: 15 },
});
