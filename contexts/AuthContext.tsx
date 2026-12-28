import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

interface UserData {
  name: string;
  email: string;
}

interface AuthContextType {
  user: UserData | null;
  loadingAuth: boolean;
  login: (name: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loadingAuth: true,
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);

  useEffect(() => {
    async function loadSession() {
      try {
        const savedUser = await AsyncStorage.getItem("@workout_user");
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.log("Gagal memuat sesi:", e);
      } finally {
        setLoadingAuth(false);
      }
    }
    loadSession();
  }, []);

  async function login(name: string, email: string) {
    const newUser = { name: name.trim(), email: email.trim() };
    await AsyncStorage.setItem("@workout_user", JSON.stringify(newUser));
    setUser(newUser);
  }

  async function logout() {
    await AsyncStorage.removeItem("@workout_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loadingAuth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
