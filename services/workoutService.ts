import { Workout } from '../types/workout';

export function simulateWorkoutSync(workoutName: string): Promise<string> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (workoutName.trim().length > 0) {
        resolve(`Workout "${workoutName}" berhasil disinkronkan!`);
      } else {
        reject(new Error('Nama workout tidak boleh kosong.'));
      }
    }, 800);
  });
}

export function runSyncWithThen(name: string): Promise<string> {
  return simulateWorkoutSync(name)
    .then((message) => {
      console.log('SUKSES (.then):', message);
      return message;
    })
    .catch((err) => {
      console.error('GAGAL (.catch):', err.message);
      throw err;
    });
}

export async function fetchWorkoutsFromAPI(): Promise<Workout[]> {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=5');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    return data.map((item: any, index: number) => ({
      id: String(item.id),
      name: item.title.slice(0, 20),
      duration: 15 + index * 10,
      category: index % 2 === 0 ? 'Strength' : 'Cardio',
    }));
  } catch (error) {
    console.error('Gagal fetch workouts:', error);
    return [];
  }
}
