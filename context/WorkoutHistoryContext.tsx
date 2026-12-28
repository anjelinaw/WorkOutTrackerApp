import React, { createContext, useContext, useState } from 'react';

export interface HistoryItem {
  id: string;
  date: string;
  workoutName: string;
  duration: number;
  calories: number;
}

interface WorkoutHistoryContextType {
  history: HistoryItem[];
  addHistory: (workoutName: string, duration?: number, calories?: number) => void;
}

const INITIAL_HISTORY: HistoryItem[] = [
  { id: 'h1', date: 'Hari Ini', workoutName: 'Pilates Core & Pinggang', duration: 20, calories: 140 },
  { id: 'h2', date: 'Kemarin', workoutName: 'Zumba / Dance Cardio', duration: 30, calories: 280 },
  { id: 'h3', date: '2 Hari Lalu', workoutName: 'Morning Yoga Flow', duration: 25, calories: 110 },
];

const WorkoutHistoryContext = createContext<WorkoutHistoryContextType | undefined>(undefined);

export function WorkoutHistoryProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryItem[]>(INITIAL_HISTORY);

  const addHistory = (workoutName: string, duration = 20, calories = 150) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      date: 'Hari Ini • Baru Selesai',
      workoutName,
      duration,
      calories,
    };
    setHistory((prev) => [newItem, ...prev]);
  };

  return (
    <WorkoutHistoryContext.Provider value={{ history, addHistory }}>
      {children}
    </WorkoutHistoryContext.Provider>
  );
}

export function useWorkoutHistory() {
  const ctx = useContext(WorkoutHistoryContext);
  if (!ctx) throw new Error('useWorkoutHistory harus di dalam WorkoutHistoryProvider');
  return ctx;
}