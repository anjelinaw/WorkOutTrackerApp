import React, { createContext, useContext, useState } from "react";

export type Gender = "Laki-laki" | "Perempuan";
export type WorkoutLog = {
  name: string;
  kcal: number;
  minutesDone: number;
  idealMinutes: number;
  youtubeUrl?: string;
};

type AppState = {
  user: { name: string; email: string; gender: Gender } | null;
  goal: string;
  targetKcal: number;
  doneWorkouts: WorkoutLog[];
  login: (name: string, email: string, gender: Gender) => void;
  updateProfile: (name: string, email: string, gender: Gender) => void;
  logout: () => void;
  setGoal: (goal: string, targetKcal: number) => void;
  addWorkout: (log: WorkoutLog) => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppState["user"]>(null);
  const [goal, setGoalState] = useState("Turunkan Berat Badan");
  const [targetKcal, setTargetKcal] = useState(400);
  const [doneWorkouts, setDoneWorkouts] = useState<WorkoutLog[]>([]);

  function login(name: string, email: string, gender: Gender) {
    setUser({ name, email, gender });
  }

  function updateProfile(name: string, email: string, gender: Gender) {
    setUser({ name, email, gender });
  }

  function logout() {
    setUser(null);
    setDoneWorkouts([]);
  }

  function setGoal(newGoal: string, kcal: number) {
    setGoalState(newGoal);
    setTargetKcal(kcal);
  }

  function addWorkout(log: WorkoutLog) {
    setDoneWorkouts((prev) => [log, ...prev]);
  }

  return (
    <AppContext.Provider
      value={{ user, goal, targetKcal, doneWorkouts, login, updateProfile, logout, setGoal, addWorkout }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
