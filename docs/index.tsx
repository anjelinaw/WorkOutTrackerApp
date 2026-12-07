
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import PageButton from "../../components/PageButton";
import { pageStyles } from "../../styles";
import { useTheme } from "../../contexts/ThemeContext";

export default function DocsPage() {
  const router = useRouter();
  const { darkMode } = useTheme();

  const backgroundColor = darkMode ? "#101820" : "#F4F7F5";
  const textColor = darkMode ? "#FFFFFF" : "#17211B";

  return (
    <View style={[pageStyles.container, { backgroundColor }]}>
      <Text style={[pageStyles.title, { color: textColor }]}>
        Dokumentasi
      </Text>

      <Text style={[pageStyles.description, { color: textColor }]}>
        Pelajari fitur WorkOut Tracker.
      </Text>

      <PageButton
        title="Tentang Aplikasi"
        onPress={() => router.push("/docs/about")}
      />

      <PageButton
        title="Cara Menggunakan"
        onPress={() => router.push("/docs/how-to-use")}
      />

      <PageButton
        title="Kembali"
        onPress={() => router.back()}
      />
    </View>
  );
}
