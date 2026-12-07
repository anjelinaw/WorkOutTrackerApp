
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "../../contexts/ThemeContext";
import PageButton from "../../components/PageButton";

export default function DocsDetailPage() {
  const { slug } = useLocalSearchParams<{ slug: string[] }>();
  const router = useRouter();
  const { darkMode } = useTheme();

  const path = Array.isArray(slug) ? slug.join("/") : slug ?? "";

  const content: Record<string, string> = {
    about:
      "WorkOut Tracker membantu mencatat latihan dan progress harian.",
    "how-to-use":
      "Pilih latihan di halaman Home, buka detailnya, lalu tandai latihan selesai.",
  };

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
        {path.replace(/-/g, " ")}
      </Text>

      <Text style={{ fontSize: 16, lineHeight: 24, color: textColor }}>
        {content[path] ?? "Dokumentasi belum tersedia."}
      </Text>

      <PageButton
        title="Kembali"
        onPress={() => router.back()}
      />
    </View>
  );
}
