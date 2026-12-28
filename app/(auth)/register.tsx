import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, Alert, ScrollView, StyleSheet, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, Gender } from '../../context/AuthContext';

const BG = { uri: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1080&q=80' };

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<Gender>('Perempuan');
  const [loading, setLoading] = useState(false);
  const { registerLocal } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    setLoading(true);
    const { error } = await registerLocal({ name, email, password, gender });
    setLoading(false);
    if (error) Alert.alert('Daftar Gagal', error);
    else {
      Alert.alert('Berhasil!', `Akun ${name} (${gender}) berhasil dibuat. Silakan login.`);
      router.replace('/(auth)/login');
    }
  };

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <ScrollView contentContainerStyle={styles.overlay}>
        <Text style={styles.title}>Buat Akun Baru</Text>
        <Text style={styles.subtitle}>Lengkapi datamu untuk mendapatkan menu olahraga yang sesuai.</Text>

        <Text style={styles.label}>Nama Lengkap</Text>
        <TextInput style={styles.input} placeholder="Contoh: Anjelina" placeholderTextColor="#94A3B8" value={name} onChangeText={setName} />

        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="nama@email.com" placeholderTextColor="#94A3B8" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />

        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} placeholder="Minimal 6 karakter" placeholderTextColor="#94A3B8" secureTextEntry value={password} onChangeText={setPassword} />

        <Text style={styles.label}>Jenis Kelamin</Text>
        <View style={styles.genderRow}>
          <Pressable style={[styles.genderCard, gender === 'Perempuan' && styles.genderActiveFemale]} onPress={() => setGender('Perempuan')}>
            <Ionicons name="woman" size={26} color={gender === 'Perempuan' ? '#FFFFFF' : '#CBD5E1'} />
            <Text style={[styles.genderText, gender === 'Perempuan' && { color: '#FFFFFF' }]}>Perempuan</Text>
          </Pressable>
          <Pressable style={[styles.genderCard, gender === 'Laki-laki' && styles.genderActiveMale]} onPress={() => setGender('Laki-laki')}>
            <Ionicons name="man" size={26} color={gender === 'Laki-laki' ? '#FFFFFF' : '#CBD5E1'} />
            <Text style={[styles.genderText, gender === 'Laki-laki' && { color: '#FFFFFF' }]}>Laki-laki</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#EC4899" style={{ marginTop: 20 }} />
        ) : (
          <Pressable style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Daftar Sekarang</Text>
          </Pressable>
        )}

        <Pressable onPress={() => router.replace('/(auth)/login')} style={{ marginTop: 18 }}>
          <Text style={styles.link}>Sudah punya akun? Login di sini</Text>
        </Pressable>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { flexGrow: 1, backgroundColor: 'rgba(15, 23, 42, 0.78)', padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#CBD5E1', marginBottom: 24 },
  label: { color: '#F1F5F9', fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: { backgroundColor: 'rgba(30, 41, 59, 0.88)', color: '#FFFFFF', borderWidth: 1, borderColor: '#475569', borderRadius: 12, padding: 13, marginBottom: 16 },
  genderRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  genderCard: { flex: 1, backgroundColor: 'rgba(30, 41, 59, 0.85)', borderWidth: 1.5, borderColor: '#475569', borderRadius: 14, paddingVertical: 16, alignItems: 'center', gap: 6 },
  genderActiveFemale: { backgroundColor: '#EC4899', borderColor: '#F472B6' },
  genderActiveMale: { backgroundColor: '#2563EB', borderColor: '#60A5FA' },
  genderText: { color: '#CBD5E1', fontWeight: '600' },
  button: { backgroundColor: '#EC4899', paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  link: { color: '#F472B6', textAlign: 'center', fontWeight: '500' },
});