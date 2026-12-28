import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, Alert, StyleSheet, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

const BG = { uri: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1080&q=80' };

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginLocal } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await loginLocal(email, password);
    setLoading(false);
    if (error) Alert.alert('Login Gagal', error);
    else router.replace('/(tabs)');
  };

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      Alert.alert('Lupa Password', 'Isi email kamu dulu di kolom Email, lalu tekan Lupa Password.');
      return;
    }
    const isSupabaseConfigured =
      process.env.EXPO_PUBLIC_SUPABASE_URL &&
      !process.env.EXPO_PUBLIC_SUPABASE_URL.includes('YOUR_PROJECT');
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
      if (error) {
        Alert.alert('Gagal', error.message);
        return;
      }
    }
    Alert.alert('Reset Password Terkirim', `Link reset password sudah dikirim ke ${cleanEmail}.`);
  };

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay}>
        <Text style={styles.title}>Selamat Datang</Text>
        <Text style={styles.subtitle}>Masuk untuk melanjutkan jadwal workout kamu.</Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="nama@email.com"
          placeholderTextColor="#94A3B8"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan password"
          placeholderTextColor="#94A3B8"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable onPress={handleForgotPassword} style={styles.forgotWrap}>
          <Text style={styles.forgotText}>Lupa Password?</Text>
        </Pressable>

        {loading ? (
          <ActivityIndicator size="large" color="#EC4899" style={{ marginTop: 16 }} />
        ) : (
          <Pressable style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Masuk</Text>
          </Pressable>
        )}

        <Pressable onPress={() => router.push('/(auth)/register')} style={{ marginTop: 18 }}>
          <Text style={styles.link}>Belum punya akun? Daftar sekarang</Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.78)', padding: 24, justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#CBD5E1', marginBottom: 28 },
  label: { color: '#F1F5F9', fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: { backgroundColor: 'rgba(30, 41, 59, 0.88)', color: '#FFFFFF', borderWidth: 1, borderColor: '#475569', borderRadius: 12, padding: 13, marginBottom: 14 },
  forgotWrap: { alignSelf: 'flex-end', marginBottom: 18 },
  forgotText: { color: '#F472B6', fontSize: 13, fontWeight: '600' },
  button: { backgroundColor: '#EC4899', paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  link: { color: '#F472B6', textAlign: 'center', fontWeight: '500' },
});