import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { Pedometer } from "expo-sensors";
import { useEffect, useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { pageStyles } from "../styles";

export default function WorkoutDeviceScreen() {
  const router = useRouter();
  const { darkMode } = useTheme();
  const { user } = useAuth();

  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [loadingLocation, setLoadingLocation] = useState<boolean>(false);
  const [isPedometerAvailable, setIsPedometerAvailable] =
    useState<string>("Memeriksa...");
  const [currentStepCount, setCurrentStepCount] = useState<number>(0);

  const backgroundColor = darkMode ? "#0D0B0E" : "#F4F7F5";
  const textColor = darkMode ? "#FFFFFF" : "#17211B";
  const cardColor = darkMode ? "#161318" : "#FFFFFF";
  const borderColor = darkMode ? "#3F3F46" : "#D8E1DC";

  useEffect(() => {
    let subscription: Pedometer.Subscription | null = null;

    async function subscribePedometer() {
      const isAvailable = await Pedometer.isAvailableAsync();
      setIsPedometerAvailable(
        isAvailable ? "Aktif" : "Tidak didukung di perangkat ini",
      );

      if (isAvailable) {
        subscription = Pedometer.watchStepCount((result) => {
          setCurrentStepCount(result.steps);
        });
      }
    }

    subscribePedometer();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  async function handleWorkoutCheckIn() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoadingLocation(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert(
          "Izin Ditolak",
          "Aplikasi memerlukan izin lokasi untuk mencatat tempat workout.",
        );
        setLoadingLocation(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Error",
        "Gagal mengambil lokasi. Pastikan GPS perangkat menyala.",
      );
    } finally {
      setLoadingLocation(false);
    }
  }

  function handleResetSession() {
    setLocation(null);
    setCurrentStepCount(0);
    Haptics.selectionAsync();
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor }}
      contentContainerStyle={{ padding: 22, gap: 16 }}
    >
      <Pressable onPress={() => router.back()}>
        <Text style={{ color: "#EAB308", fontWeight: "bold", fontSize: 14 }}>
          ← Kembali ke Dashboard
        </Text>
      </Pressable>

      <Text style={[pageStyles.title, { color: "#F472B6" }]}>
        Sensor & Lokasi Workout
      </Text>
      <Text style={[pageStyles.description, { color: textColor }]}>
        Atlet: {user?.name || "Pengguna"} • Modul 5 Device Access
      </Text>

      {/* KARTU 1: EXPO-SENSORS (PEDOMETER) */}
      <View
        style={[
          pageStyles.card,
          { backgroundColor: cardColor, borderColor: "#F472B6" },
        ]}
      >
        <Text style={[pageStyles.subtitle, { color: "#F472B6" }]}>
          Sensor Langkah (Pedometer)
        </Text>
        <Text style={{ color: "#22C55E", fontSize: 13 }}>
          Status Sensor: {isPedometerAvailable}
        </Text>
        <Text style={[styles.stepNumber, { color: textColor }]}>
          {currentStepCount}
        </Text>
        <Text style={{ color: textColor, textAlign: "center", fontSize: 13 }}>
          Langkah Sesi Ini (Jalan atau goyangkan HP untuk tes)
        </Text>
      </View>

      {/* KARTU 2: EXPO-LOCATION (GPS CHECK-IN) */}
      <View
        style={[
          pageStyles.card,
          { backgroundColor: cardColor, borderColor: "#EAB308" },
        ]}
      >
        <Text style={[pageStyles.subtitle, { color: "#EAB308" }]}>
          Check-In Lokasi Latihan (GPS)
        </Text>

        <Pressable
          style={styles.checkInButton}
          onPress={handleWorkoutCheckIn}
          disabled={loadingLocation}
        >
          <Text style={styles.checkInButtonText}>
            {loadingLocation
              ? "Mencari Koordinat..."
              : "Check-In Lokasi Workout"}
          </Text>
        </Pressable>

        {location && (
          <View style={[styles.resultBox, { borderColor }]}>
            <Text style={[styles.label, { color: textColor }]}>Latitude:</Text>
            <Text style={[styles.value, { color: textColor }]}>
              {location.coords.latitude}
            </Text>

            <Text style={[styles.label, { color: textColor }]}>Longitude:</Text>
            <Text style={[styles.value, { color: textColor }]}>
              {location.coords.longitude}
            </Text>

            <Text style={[styles.label, { color: textColor }]}>
              Akurasi GPS:
            </Text>
            <Text style={[styles.value, { color: textColor }]}>
              {location.coords.accuracy?.toFixed(2)} meter
            </Text>
          </View>
        )}
      </View>

      <Pressable style={styles.resetButton} onPress={handleResetSession}>
        <Text style={styles.resetButtonText}>Reset Data Sesi</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  stepNumber: {
    fontSize: 44,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 8,
  },
  checkInButton: {
    backgroundColor: "#EAB308",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  checkInButtonText: {
    color: "#0D0B0E",
    fontWeight: "bold",
    fontSize: 14,
  },
  resultBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  label: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
  value: {
    fontSize: 15,
    fontWeight: "600",
  },
  resetButton: {
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DC2626",
  },
  resetButtonText: {
    color: "#DC2626",
    fontWeight: "bold",
  },
});
