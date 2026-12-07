
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../contexts/ThemeContext";
import PageButton from "../components/PageButton";
import { pageStyles } from "../styles";

const workouts = [
  {
    id: "1",
    name: "Full Body Workout",
    duration: "30 menit",
    calories: 250,
  },
  {
    id: "2",
    name: "Cardio Training",
    duration: "20 menit",
    calories: 180,
  },
  {
    id: "3",
    name: "Leg Day",
    duration: "25 menit",
    calories: 200,
  },
];

export default function HomePage() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    console.log("WorkOut Tracker Home dimuat");
  }, []);

  const backgroundColor = darkMode ? "#101820" : "#F4F7F5";
  const textColor = darkMode ? "#FFFFFF" : "#17211B";
  const cardColor = darkMode ? "#1C2933" : "#FFFFFF";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor }}
      contentContainerStyle={{ padding: 22, gap: 16 }}
    >
      <Text style={[pageStyles.title, { color: textColor }]}>
        WorkOut Tracker
      </Text>

      <Text style={[pageStyles.description, { color: textColor }]}>
        Catat latihanmu dan bangun kebiasaan hidup aktif!
      </Text>

      <View
        style={[
          pageStyles.card,
          { backgroundColor: cardColor, borderColor: "#22A06B" },
        ]}
      >
        <Text style={[pageStyles.subtitle, { color: textColor }]}>
          Progress Hari Ini
        </Text>

        <Text style={{ color: textColor }}>
          {completed.length} dari {workouts.length} latihan selesai
        </Text>

        <View
          style={{
            height: 8,
            backgroundColor: darkMode ? "#34434D" : "#DDE7E1",
            borderRadius: 8,
            marginTop: 8,
          }}
        >
          <View
            style={{
              height: 8,
              width: `${(completed.length / workouts.length) * 100}%`,
              backgroundColor: "#22A06B",
              borderRadius: 8,
            }}
          />
        </View>
      </View>

      <Text style={[pageStyles.subtitle, { color: textColor }]}>
        Daftar Latihan
      </Text>

      {workouts.map((workout) => (
        <View
          key={workout.id}
          style={[
            pageStyles.card,
            {
              backgroundColor: cardColor,
              borderColor: darkMode ? "#34434D" : "#D8E1DC",
            },
          ]}
        >
          <Text style={[pageStyles.subtitle, { color: textColor }]}>
            {workout.name}
          </Text>

          <Text style={{ color: textColor }}>
            Durasi: {workout.duration}
          </Text>

          <Text style={{ color: textColor }}>
            Estimasi kalori: {workout.calories} kcal
          </Text>

          <PageButton
            title="Lihat Detail"
            onPress={() => router.push(`/workout/${workout.id}`)}
          />

          <PageButton
            title={
              completed.includes(workout.id)
                ? "Batalkan Selesai"
                : "Tandai Selesai"
            }
            onPress={() =>
              setCompleted((previous) =>
                previous.includes(workout.id)
                  ? previous.filter((id) => id !== workout.id)
                  : [...previous, workout.id]
              )
            }
          />
        </View>
      ))}

      <PageButton
        title="Pengaturan Tema"
        onPress={() => router.push("/settings")}
      />

      <PageButton
        title="Codelab 1 - Dark Mode"
        onPress={() => router.push("/usecontext_example")}
      />

      <PageButton
        title="Dokumentasi"
        onPress={() => router.push("/docs")}
      />
    </ScrollView>
  );
}
