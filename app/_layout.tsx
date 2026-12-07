
import { Stack } from "expo-router";
import { ThemeProvider } from "../contexts/ThemeContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: "WorkOut Tracker" }}
        />
        <Stack.Screen
          name="workout/[id]"
          options={{ title: "Workout Detail" }}
        />
        <Stack.Screen
          name="settings"
          options={{ title: "Settings" }}
        />
        <Stack.Screen
          name="usecontext_example"
          options={{ title: "Dark Mode Demo" }}
        />
        <Stack.Screen
          name="docs/index"
          options={{ title: "Documentation" }}
        />
        <Stack.Screen
          name="docs/[...slug]"
          options={{ title: "Documentation Detail" }}
        />
      </Stack>
    </ThemeProvider>
  );
}
