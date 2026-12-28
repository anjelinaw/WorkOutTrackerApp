import React from 'react';
import { View, Text, Pressable, StyleSheet, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const BG = { uri: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1080&q=80' };

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay}>
        <View style={styles.badge}>
          <Ionicons name="fitness" size={56} color="#FFFFFF" />
        </View>
        <Text style={styles.hello}>Hello, Welcome!</Text>
        <Text style={styles.title}>WorkOut Tracker</Text>
        <Text style={styles.subtitle}>
          Program olahraga yang dipersonalisasi sesuai kebutuhan tubuhmu. Mulai hidup sehat hari ini!
        </Text>
        <View style={styles.buttonGroup}>
          <Pressable style={styles.primaryBtn} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.primaryText}>Masuk (Login)</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.secondaryText}>Daftar Akun Baru</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.72)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  badge: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#EC4899', alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  hello: { fontSize: 18, color: '#F472B6', fontWeight: '600', marginBottom: 6 },
  title: { fontSize: 34, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 12 },
  subtitle: { fontSize: 15, color: '#E2E8F0', textAlign: 'center', lineHeight: 22, marginBottom: 40 },
  buttonGroup: { width: '100%', gap: 14 },
  primaryBtn: { backgroundColor: '#EC4899', paddingVertical: 15, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  secondaryBtn: { borderWidth: 1.5, borderColor: '#FFFFFF', backgroundColor: 'rgba(15, 23, 42, 0.45)', paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  secondaryText: { color: '#F8FAFC', fontSize: 16, fontWeight: '600' },
});