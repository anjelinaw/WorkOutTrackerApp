export interface Workout {
  id: string;
  name: string;
  duration: number; // dalam menit
  category: 'Cardio' | 'Strength' | 'Flexibility';
  imageUrl?: string;
}
