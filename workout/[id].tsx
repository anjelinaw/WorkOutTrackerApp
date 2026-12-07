
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import PageButton from "../../components/PageButton";

const workouts: Record<
  string,
  {
    name: string;
    duration: string;
    calories: number;
    description: string;
  }
> = {
  "1": {
    name: "Full Body Workout",
    duration: "30 menit",
    calories: 250,
    description: "Latihan seluruh tubuh untuk membangun kebugaran.",
  },
  "2": {
    name: "Cardio Training",
    duration: "20 menit",
    calories: 180,
    description: "Latihan kardio untuk melatih daya tahan tubuh.",
  },
  "3": {
    name: "Leg Day",
    duration: "25 menit",
    calories: 200,
    description: "Latihan yang berfokus pada otot kaki.",
  },
};

export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { darkMode } = useTheme();

  const workout = workouts[id ?? ""];
  const backgroundColor = darkMode ? "#101820" : "#F4F7F5";
  const textColor = darkMode ? "#FFFFFF" : "#17211B";

  return (
    <View
      style={{
        flex: 1,
        padding: 24,
        gap: 16,
        backgroundColor,
      }}
    >
      <Text
        style={{
          fontSize: 26,
          fontWeight: "bold",
          color: textColor,
        }}
      >
        Detail Latihan
      </Text>

      {workout ? (
        <>
          <Text style={{ fontSize: 21, color: textColor }}>
            {workout.name}
          </Text>

          <Text style={{ color: textColor }}>
            Durasi: {workout.duration}
          </Text>

          <Text style={{ color: textColor }}>
            Estimasi kalori: {workout.calories} kcal
          </Text>

          <Text style={{ color: textColor }}>
            {workout.description}
          </Text>
        </>
      ) : (
        <Text style={{ color: textColor }}>
          Latihan tidak ditemukan.
        </Text>
      )}

      <PageButton
        title="Kembali"
        onPress={() => router.back()}
      />
    </View>
  );
}
