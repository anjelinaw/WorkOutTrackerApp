
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../contexts/ThemeContext";
import PageButton from "../components/PageButton";

export default function SettingsPage() {
  const router = useRouter();
  const { darkMode, setDarkMode } = useTheme();

  const backgroundColor = darkMode ? "#101820" : "#F4F7F5";
  const textColor = darkMode ? "#FFFFFF" : "#17211B";

  return (
    <View
      style={{
        flex: 1,
        padding: 24,
        gap: 18,
        backgroundColor,
      }}
    >
      <Text
        style={{
          fontSize: 28,
          fontWeight: "bold",
          color: textColor,
        }}
      >
        Pengaturan
      </Text>

      <Text style={{ fontSize: 16, color: textColor }}>
        Tema saat ini: {darkMode ? "Dark Mode" : "Light Mode"}
      </Text>

      <PageButton
        title={darkMode ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
        onPress={() => setDarkMode(!darkMode)}
      />

      <PageButton
        title="Kembali ke Home"
        onPress={() => router.replace("/")}
      />
    </View>
  );
}
