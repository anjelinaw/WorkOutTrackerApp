import React, { useMemo, useState } from "react";
import { View, Text, FlatList, Pressable, TextInput, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../lib/theme";
import { useApp } from "../lib/store";

const TOTAL_DATA = 100000;

export default function DataScreen() {
  const router = useRouter();
  const { user } = useApp();
  const [query, setQuery] = useState("");

  const baseList = useMemo(() => {
    if (user?.gender === "Perempuan") {
      return ["Jalan Santai", "Lari", "Pilates", "Yoga", "Squat", "Zumba", "Plank", "Skipping"];
    }
    return ["Lari", "Jalan Santai", "Push Up", "Pull Up", "Plank", "Squat Jump", "HIIT", "Sit Up"];
  }, [user?.gender]);

  const data = useMemo(() => {
    const items = Array.from({ length: TOTAL_DATA }, (_, i) => {
      const name = baseList[i % baseList.length];
      return {
        id: String(i + 1),
        name,
        title: `${name} • Program #${i + 1}`,
        kcal: ((i * 11) % 350) + 100,
        minutes: ((i * 3) % 40) + 15,
      };
    });
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter((item) => item.title.toLowerCase().includes(q));
  }, [baseList, query]);

  return (
    <View style={s.container}>
      <Text style={s.header}>
        Rekomendasi Olahraga untuk {user?.gender || "Kamu"}
      </Text>
      <TextInput
        style={s.search}
        placeholder="Cari olahraga (misal: Lari, Jalan Santai, Yoga)..."
        placeholderTextColor={COLORS.muted}
        value={query}
        onChangeText={setQuery}
      />

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        initialNumToRender={15}
        maxToRenderPerBatch={20}
        windowSize={10}
        renderItem={({ item }) => (
          <Pressable
            style={s.row}
            onPress={() =>
              router.push({
                pathname: "/tutorial",
                params: {
                  workout: item.name,
                  kcal: String(item.kcal),
                  minutes: String(item.minutes),
                },
              })
            }
          >
            <View>
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.sub}>Estimasi {item.minutes} menit • Ketuk untuk tutorial</Text>
            </View>
            <Text style={s.kcal}>{item.kcal} kkal</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  header: { color: COLORS.primary, fontWeight: "700", fontSize: 14, marginBottom: 10 },
  search: {
    backgroundColor: COLORS.card,
    color: COLORS.text,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { color: COLORS.text, fontWeight: "700", fontSize: 14 },
  sub: { color: COLORS.muted, fontSize: 11, marginTop: 2 },
  kcal: { color: COLORS.amber, fontWeight: "800" },
});

