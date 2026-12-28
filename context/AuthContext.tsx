import React, { createContext, useContext, useState } from 'react';
import { supabase } from '../lib/supabase';

export type Gender = 'Perempuan' | 'Laki-laki';

export interface UserProfile {
  name: string;
  email: string;
  password: string;
  gender: Gender;
}

interface AuthContextType {
  user: UserProfile | null;
  registeredUsers: UserProfile[];
  registerLocal: (profile: UserProfile) => Promise<{ error?: string }>;
  loginLocal: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  registeredUsers: [],
  registerLocal: async () => ({}),
  loginLocal: async () => ({}),
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>([]);

  const isSupabaseConfigured =
    process.env.EXPO_PUBLIC_SUPABASE_URL &&
    !process.env.EXPO_PUBLIC_SUPABASE_URL.includes('YOUR_PROJECT');

  const registerLocal = async (profile: UserProfile) => {
    const cleanEmail = profile.email.trim().toLowerCase();
    if (!profile.name.trim() || !cleanEmail || profile.password.length < 6) {
      return { error: 'Nama, email wajib diisi, dan password minimal 6 karakter.' };
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: profile.password,
        options: { data: { name: profile.name.trim(), gender: profile.gender } },
      });
      if (error) return { error: error.message };
    }

    const newUser = { ...profile, email: cleanEmail };
    setRegisteredUsers((prev) => [...prev.filter((u) => u.email !== cleanEmail), newUser]);
    return {};
  };

  const loginLocal = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) return { error: error.message };
      const meta = data.user?.user_metadata || {};
      setUser({
        name: meta.name || cleanEmail.split('@')[0],
        email: cleanEmail,
        password: '',
        gender: (meta.gender as Gender) || 'Perempuan',
      });
      return {};
    }

    const found = registeredUsers.find(
      (u) => u.email === cleanEmail && u.password === password
    );
    if (!found) {
      return { error: 'Email atau password salah, atau akun belum didaftarkan.' };
    }
    setUser(found);
    return {};
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, registeredUsers, registerLocal, loginLocal, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
