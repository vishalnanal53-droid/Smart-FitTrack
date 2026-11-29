export interface Food {
  id: string;
  name: string;
  category: string;
  calories_per_serving: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  serving_size: string;
  created_at: string;
}

export interface FoodLog {
  id: string;
  food_id: string | null;
  log_date: string;
  meal: string;
  quantity: number;
  food_name: string;
  calories_per_serving: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  serving_size: string;
  created_at: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: string;
  muscle_group: string;
  equipment: string | null;
  created_at: string;
}

export interface WorkoutLog {
  id: string;
  exercise_id: string | null;
  log_date: string;
  exercise_name: string;
  category: string;
  muscle_group: string;
  sets: number;
  reps: number;
  weight: number;
  duration_minutes: number;
  notes: string | null;
  created_at: string;
}

export interface WeightEntry {
  id: string;
  entry_date: string;
  weight_kg: number;
  created_at: string;
}

export interface DailyTarget {
  id: string;
  calorie_goal: number;
  protein_goal_g: number;
  carbs_goal_g: number;
  fat_goal_g: number;
  target_weight_kg: number | null;
  updated_at: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
