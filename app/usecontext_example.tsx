
import { Text, View } from "react-native";
import { useTheme } from "../contexts/ThemeContext";
import PageButton from "../components/PageButton";

export default function UseContextExample() {
  const { darkMode, setDarkMode } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        gap: 18,
        backgroundColor: darkMode ? "black" : "white",
      }}
    >
      <Text
        style={{
          fontSize: 26,
          fontWeight: "bold",
          color: darkMode ? "white" : "black",
        }}
      >
        {darkMode ? "Dark Mode" : "Light Mode"}
      </Text>

      <Text style={{ color: darkMode ? "white" : "black" }}>
        Tema ini dikelola menggunakan useContext.
      </Text>

      <PageButton
        title="Toggle Theme"
        onPress={() => setDarkMode(!darkMode)}
      />
    </View>
  );
}
