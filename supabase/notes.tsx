import { View, Text, Button } from 'react-native';
import { router } from 'expo-router';

export default function HomeScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Halaman Utama</Text>
      
      {/* Tombol navigasi ke halaman notes */}
      <Button 
        title="Buka Halaman Notes" 
        onPress={() => router.push('/notes')} 
      />
    </View>
  );
}

