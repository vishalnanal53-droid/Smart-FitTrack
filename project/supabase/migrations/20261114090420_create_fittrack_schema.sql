/*
# FitTrack — Fitness & Nutrition Tracker Schema

1. Purpose
   A single-tenant fitness tracking app (no auth) that lets users:
   - Track daily food intake (calories + macros) across meals
   - Log workouts (exercises with sets, reps, weight)
   - Track body weight over time
   - View progress charts and dashboards

2. New Tables
   - `foods`: food/nutrition database (name, calories, protein, carbs, fat per serving)
   - `food_logs`: individual food entries logged on a specific date to a meal slot
   - `exercises`: exercise library (name, category, muscle group)
   - `workout_logs`: logged exercises with sets, reps, weight on a specific date
   - `weight_entries`: body weight entries by date
   - `daily_targets`: calorie and macro goal settings

3. Security
   - All tables: RLS enabled, TO anon + authenticated with USING(true) / WITH CHECK(true) because this is a single-tenant app with no sign-in.
   - CRUD grants to anon + authenticated on all tables.

4. Seed Data
   - 30 common foods across categories
   - 16 exercises across categories
*/

-- ========== foods ==========
CREATE TABLE IF NOT EXISTS foods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Other',
  calories_per_serving integer NOT NULL DEFAULT 0,
  protein_g numeric(6,2) NOT NULL DEFAULT 0,
  carbs_g numeric(6,2) NOT NULL DEFAULT 0,
  fat_g numeric(6,2) NOT NULL DEFAULT 0,
  serving_size text NOT NULL DEFAULT '1 serving',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE foods ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON foods TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_foods" ON foods;
CREATE POLICY "anon_select_foods" ON foods FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_foods" ON foods;
CREATE POLICY "anon_insert_foods" ON foods FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_foods" ON foods;
CREATE POLICY "anon_update_foods" ON foods FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_foods" ON foods;
CREATE POLICY "anon_delete_foods" ON foods FOR DELETE TO anon, authenticated USING (true);

-- ========== food_logs ==========
CREATE TABLE IF NOT EXISTS food_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  food_id uuid REFERENCES foods(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  meal text NOT NULL DEFAULT 'snack',
  quantity numeric(6,2) NOT NULL DEFAULT 1,
  food_name text NOT NULL,
  calories_per_serving integer NOT NULL DEFAULT 0,
  protein_g numeric(6,2) NOT NULL DEFAULT 0,
  carbs_g numeric(6,2) NOT NULL DEFAULT 0,
  fat_g numeric(6,2) NOT NULL DEFAULT 0,
  serving_size text NOT NULL DEFAULT '1 serving',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON food_logs TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_food_logs" ON food_logs;
CREATE POLICY "anon_select_food_logs" ON food_logs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_food_logs" ON food_logs;
CREATE POLICY "anon_insert_food_logs" ON food_logs FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_food_logs" ON food_logs;
CREATE POLICY "anon_update_food_logs" ON food_logs FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_food_logs" ON food_logs;
CREATE POLICY "anon_delete_food_logs" ON food_logs FOR DELETE TO anon, authenticated USING (true);

-- ========== exercises ==========
CREATE TABLE IF NOT EXISTS exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Strength',
  muscle_group text NOT NULL DEFAULT 'Full Body',
  equipment text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON exercises TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_exercises" ON exercises;
CREATE POLICY "anon_select_exercises" ON exercises FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_exercises" ON exercises;
CREATE POLICY "anon_insert_exercises" ON exercises FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_exercises" ON exercises;
CREATE POLICY "anon_update_exercises" ON exercises FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_exercises" ON exercises;
CREATE POLICY "anon_delete_exercises" ON exercises FOR DELETE TO anon, authenticated USING (true);

-- ========== workout_logs ==========
CREATE TABLE IF NOT EXISTS workout_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id uuid REFERENCES exercises(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  exercise_name text NOT NULL,
  category text NOT NULL DEFAULT 'Strength',
  muscle_group text NOT NULL DEFAULT 'Full Body',
  sets integer NOT NULL DEFAULT 3,
  reps integer NOT NULL DEFAULT 10,
  weight numeric(6,2) NOT NULL DEFAULT 0,
  duration_minutes integer NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON workout_logs TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_workout_logs" ON workout_logs;
CREATE POLICY "anon_select_workout_logs" ON workout_logs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_workout_logs" ON workout_logs;
CREATE POLICY "anon_insert_workout_logs" ON workout_logs FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_workout_logs" ON workout_logs;
CREATE POLICY "anon_update_workout_logs" ON workout_logs FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_workout_logs" ON workout_logs;
CREATE POLICY "anon_delete_workout_logs" ON workout_logs FOR DELETE TO anon, authenticated USING (true);

-- ========== weight_entries ==========
CREATE TABLE IF NOT EXISTS weight_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_date date NOT NULL UNIQUE,
  weight_kg numeric(6,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE weight_entries ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON weight_entries TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_weight_entries" ON weight_entries;
CREATE POLICY "anon_select_weight_entries" ON weight_entries FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_weight_entries" ON weight_entries;
CREATE POLICY "anon_insert_weight_entries" ON weight_entries FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_weight_entries" ON weight_entries;
CREATE POLICY "anon_update_weight_entries" ON weight_entries FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_weight_entries" ON weight_entries;
CREATE POLICY "anon_delete_weight_entries" ON weight_entries FOR DELETE TO anon, authenticated USING (true);

-- ========== daily_targets ==========
CREATE TABLE IF NOT EXISTS daily_targets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  calorie_goal integer NOT NULL DEFAULT 2200,
  protein_goal_g integer NOT NULL DEFAULT 150,
  carbs_goal_g integer NOT NULL DEFAULT 250,
  fat_goal_g integer NOT NULL DEFAULT 70,
  target_weight_kg numeric(6,2),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE daily_targets ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON daily_targets TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_daily_targets" ON daily_targets;
CREATE POLICY "anon_select_daily_targets" ON daily_targets FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_daily_targets" ON daily_targets;
CREATE POLICY "anon_insert_daily_targets" ON daily_targets FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_daily_targets" ON daily_targets;
CREATE POLICY "anon_update_daily_targets" ON daily_targets FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_daily_targets" ON daily_targets;
CREATE POLICY "anon_delete_daily_targets" ON daily_targets FOR DELETE TO anon, authenticated USING (true);

-- ========== Indexes ==========
CREATE INDEX IF NOT EXISTS idx_food_logs_date ON food_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_workout_logs_date ON workout_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_weight_entries_date ON weight_entries(entry_date);

-- ========== Seed Foods ==========
INSERT INTO foods (name, category, calories_per_serving, protein_g, carbs_g, fat_g, serving_size) VALUES
('Grilled Chicken Breast', 'Protein', 165, 31.0, 0, 3.6, '100g'),
('Salmon Fillet', 'Protein', 208, 20.0, 0, 13.0, '100g'),
('Lean Ground Beef', 'Protein', 250, 26.0, 0, 15.0, '100g'),
('Greek Yogurt', 'Dairy', 100, 17.0, 6.0, 0.7, '170g'),
('Large Eggs', 'Protein', 155, 13.0, 1.1, 11.0, '2 eggs'),
('Tofu', 'Protein', 144, 17.0, 3.0, 9.0, '100g'),
('Shrimp', 'Protein', 99, 24.0, 0.2, 0.3, '100g'),
('Tuna (canned)', 'Protein', 116, 26.0, 0, 1.0, '100g'),
('Turkey Breast', 'Protein', 135, 30.0, 0, 1.0, '100g'),
('Cottage Cheese', 'Dairy', 98, 11.0, 3.4, 4.3, '100g'),
('White Rice', 'Grains', 205, 4.3, 45.0, 0.4, '1 cup cooked'),
('Brown Rice', 'Grains', 216, 5.0, 45.0, 1.8, '1 cup cooked'),
('Oatmeal', 'Grains', 154, 6.0, 27.0, 3.0, '1 cup cooked'),
('Whole Wheat Bread', 'Grains', 80, 4.0, 14.0, 1.1, '1 slice'),
('Quinoa', 'Grains', 222, 8.0, 39.0, 3.6, '1 cup cooked'),
('Pasta', 'Grains', 220, 8.0, 43.0, 1.3, '1 cup cooked'),
('Sweet Potato', 'Vegetables', 112, 2.0, 26.0, 0.1, '1 medium'),
('Broccoli', 'Vegetables', 55, 3.7, 11.0, 0.6, '1 cup'),
('Spinach', 'Vegetables', 7, 0.9, 1.1, 0.1, '1 cup raw'),
('Avocado', 'Fruits', 234, 2.9, 12.0, 21.0, '1 medium'),
('Banana', 'Fruits', 105, 1.3, 27.0, 0.4, '1 medium'),
('Apple', 'Fruits', 95, 0.5, 25.0, 0.3, '1 medium'),
('Blueberries', 'Fruits', 84, 1.1, 21.0, 0.5, '1 cup'),
('Almonds', 'Nuts', 164, 6.0, 6.0, 14.0, '28g'),
('Peanut Butter', 'Nuts', 188, 8.0, 6.0, 16.0, '2 tbsp'),
('Olive Oil', 'Fats', 119, 0, 0, 14.0, '1 tbsp'),
('Milk (2%)', 'Dairy', 122, 8.0, 12.0, 5.0, '1 cup'),
('Cheddar Cheese', 'Dairy', 113, 7.0, 0.4, 9.0, '28g'),
('Black Beans', 'Legumes', 227, 15.0, 41.0, 0.9, '1 cup'),
('Lentils', 'Legumes', 230, 18.0, 40.0, 0.8, '1 cup')
ON CONFLICT DO NOTHING;

-- ========== Seed Exercises ==========
INSERT INTO exercises (name, category, muscle_group, equipment) VALUES
('Bench Press', 'Strength', 'Chest', 'Barbell'),
('Push-ups', 'Strength', 'Chest', 'Bodyweight'),
('Incline Dumbbell Press', 'Strength', 'Chest', 'Dumbbells'),
('Chest Fly', 'Strength', 'Chest', 'Dumbbells'),
('Pull-ups', 'Strength', 'Back', 'Bodyweight'),
('Bent-over Row', 'Strength', 'Back', 'Barbell'),
('Lat Pulldown', 'Strength', 'Back', 'Cable Machine'),
('Deadlift', 'Strength', 'Back', 'Barbell'),
('Squat', 'Strength', 'Legs', 'Barbell'),
('Leg Press', 'Strength', 'Legs', 'Machine'),
('Lunges', 'Strength', 'Legs', 'Dumbbells'),
('Leg Curls', 'Strength', 'Legs', 'Machine'),
('Bicep Curls', 'Strength', 'Arms', 'Dumbbells'),
('Tricep Dips', 'Strength', 'Arms', 'Bodyweight'),
('Shoulder Press', 'Strength', 'Shoulders', 'Dumbbells'),
('Lateral Raises', 'Strength', 'Shoulders', 'Dumbbells'),
('Plank', 'Strength', 'Core', 'Bodyweight'),
('Sit-ups', 'Strength', 'Core', 'Bodyweight'),
('Running', 'Cardio', 'Full Body', 'None'),
('Cycling', 'Cardio', 'Legs', 'Bike'),
('Rowing', 'Cardio', 'Full Body', 'Rowing Machine'),
('Jump Rope', 'Cardio', 'Full Body', 'Jump Rope')
ON CONFLICT DO NOTHING;

-- ========== Default Daily Target ==========
INSERT INTO daily_targets (calorie_goal, protein_goal_g, carbs_goal_g, fat_goal_g, target_weight_kg)
SELECT 2200, 150, 250, 70, 75.0
WHERE NOT EXISTS (SELECT 1 FROM daily_targets);