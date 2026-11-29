import type { FoodLog, MacroTotals, MealType } from './types';

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return formatDate(date) === formatDate(today);
}

export function relativeDateLabel(date: Date): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === -1) return 'Yesterday';
  if (diff === 1) return 'Tomorrow';
  return formatDisplayDate(date);
}

export function calculateMacros(logs: FoodLog[]): MacroTotals {
  return logs.reduce(
    (acc, log) => ({
      calories: acc.calories + log.calories_per_serving * log.quantity,
      protein: acc.protein + log.protein_g * log.quantity,
      carbs: acc.carbs + log.carbs_g * log.quantity,
      fat: acc.fat + log.fat_g * log.quantity,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function round(n: number, decimals = 1): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

export function mealLabel(meal: MealType): string {
  const labels: Record<MealType, string> = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snacks',
  };
  return labels[meal];
}

export function mealOrder(meal: string): number {
  const order: Record<string, number> = {
    breakfast: 0,
    lunch: 1,
    dinner: 2,
    snack: 3,
  };
  return order[meal] ?? 4;
}

export function groupByMeal(logs: FoodLog[]): Record<MealType, FoodLog[]> {
  const groups: Record<MealType, FoodLog[]> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };
  for (const log of logs) {
    const meal = log.meal as MealType;
    if (groups[meal]) groups[meal].push(log);
  }
  return groups;
}

export function calculateBMI(weightKg: number, heightM: number): number {
  if (heightM <= 0) return 0;
  return round(weightKg / (heightM * heightM), 1);
}

export function bmiCategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-400' };
  if (bmi < 25) return { label: 'Healthy', color: 'text-emerald-400' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-amber-400' };
  return { label: 'Obese', color: 'text-rose-400' };
}
