
import { StyleSheet } from "react-native";

export const pageStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 22,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
  },
  card: {
    padding: 16,
    borderRadius: 14,
    gap: 8,
    borderWidth: 1,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  muted: {
    fontSize: 14,
    color: "#888888",
  },
});
