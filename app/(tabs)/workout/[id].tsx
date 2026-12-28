import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { workoutStyles } from '../../../styles/workoutStyles';

export default function WorkoutDetailScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={workoutStyles.container}>
      <Text style={workoutStyles.header}>{name || `Workout #${id}`}</Text>
      <Text style={workoutStyles.cardSub}>ID Latihan: {id}</Text>
      <Pressable style={[workoutStyles.button, { marginTop: 20 }]} onPress={handleBack}>
        <Text style={workoutStyles.buttonText}>Kembali ke Daftar</Text>
      </Pressable>
    </View>
  );
}
