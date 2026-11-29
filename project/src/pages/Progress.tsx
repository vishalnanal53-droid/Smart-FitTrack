import { useEffect, useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, Scale, Target, Plus, Save, Activity } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useWeightEntries } from '@/hooks/useWeightEntries';
import { useDailyTargets } from '@/hooks/useDailyTargets';
import type { FoodLog } from '@/lib/types';
import { formatDate, round, calculateBMI, bmiCategory } from '@/lib/utils';

export function Progress() {
  const { entries, loading, reload } = useWeightEntries();
  const { targets, setTargets } = useDailyTargets();
  const [calorieHistory, setCalorieHistory] = useState<{ date: string; calories: number }[]>([]);
  const [showAddWeight, setShowAddWeight] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [newDate, setNewDate] = useState(formatDate(new Date()));
  const [height, setHeight] = useState(170);
  const [editGoals, setEditGoals] = useState(false);
  const [goalForm, setGoalForm] = useState({ calories: 2200, protein: 150, carbs: 250, fat: 70, targetWeight: '' });

  useEffect(() => {
    if (targets) {
      setGoalForm({
        calories: targets.calorie_goal,
        protein: targets.protein_goal_g,
        carbs: targets.carbs_goal_g,
        fat: targets.fat_goal_g,
        targetWeight: targets.target_weight_kg?.toString() ?? '',
      });
    }
  }, [targets]);

  useEffect(() => {
    (async () => {
      const days = 14;
      const results: { date: string; calories: number }[] = [];
      const today = new Date();
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dStr = formatDate(d);
        const { data } = await supabase
          .from('food_logs')
          .select('calories_per_serving, quantity')
          .eq('log_date', dStr);
        const total = (data ?? []).reduce((sum, r) => sum + r.calories_per_serving * r.quantity, 0);
        results.push({ date: dStr, calories: Math.round(total) });
      }
      setCalorieHistory(results);
    })();
  }, []);

  const latestWeight = entries.length > 0 ? entries[entries.length - 1] : null;
  const firstWeight = entries.length > 0 ? entries[0] : null;
  const weightChange = latestWeight && firstWeight ? round(latestWeight.weight_kg - firstWeight.weight_kg) : 0;
  const targetWeight = targets?.target_weight_kg ?? null;
  const weightToGoal = latestWeight && targetWeight ? round(targetWeight - latestWeight.weight_kg) : null;

  const bmi = latestWeight ? calculateBMI(latestWeight.weight_kg, height / 100) : 0;
  const bmiInfo = bmiCategory(bmi);

  // Chart data
  const maxWeight = entries.length > 0 ? Math.max(...entries.map((e) => e.weight_kg)) : 100;
  const minWeight = entries.length > 0 ? Math.min(...entries.map((e) => e.weight_kg)) : 50;
  const weightRange = Math.max(maxWeight - minWeight, 5);
  const chartHeight = 200;
  const chartWidth = 100;

  const weightPoints = useMemo(() => {
    if (entries.length < 2) return '';
    return entries
      .map((e, i) => {
        const x = (i / (entries.length - 1)) * chartWidth;
        const y = chartHeight - ((e.weight_kg - minWeight) / weightRange) * (chartHeight - 20) - 10;
        return `${x},${y}`;
      })
      .join(' ');
  }, [entries, minWeight, weightRange]);

  const maxCalories = Math.max(...calorieHistory.map((d) => d.calories), targets?.calorie_goal ?? 2200, 1);
  const calorieGoalLine = targets?.calorie_goal ?? 2200;

  const handleAddWeight = async () => {
    const w = parseFloat(newWeight);
    if (!w || w <= 0) return;
    // Upsert by date
    const { data: existing } = await supabase
      .from('weight_entries')
      .select('id')
      .eq('entry_date', newDate)
      .maybeSingle();
    if (existing) {
      await supabase.from('weight_entries').update({ weight_kg: w }).eq('id', existing.id);
    } else {
      await supabase.from('weight_entries').insert({ entry_date: newDate, weight_kg: w });
    }
    setShowAddWeight(false);
    setNewWeight('');
    reload();
  };

  const handleSaveGoals = async () => {
    const payload = {
      calorie_goal: goalForm.calories,
      protein_goal_g: goalForm.protein,
      carbs_goal_g: goalForm.carbs,
      fat_goal_g: goalForm.fat,
      target_weight_kg: goalForm.targetWeight ? parseFloat(goalForm.targetWeight) : null,
      updated_at: new Date().toISOString(),
    };
    if (targets) {
      const { data } = await supabase.from('daily_targets').update(payload).eq('id', targets.id).select().single();
      if (data) setTargets(data);
    } else {
      const { data } = await supabase.from('daily_targets').insert(payload).select().single();
      if (data) setTargets(data);
    }
    setEditGoals(false);
  };

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-slate-500">Loading progress...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Weight + BMI section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Weight Chart */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale size={18} className="text-lime-400" />
              <h2 className="font-display text-sm font-semibold text-white">Weight Trend</h2>
            </div>
            <button
              onClick={() => { setNewDate(formatDate(new Date())); setShowAddWeight(true); }}
              className="flex items-center gap-1.5 rounded-lg bg-lime-400/10 px-3 py-2 text-sm font-medium text-lime-400 transition hover:bg-lime-400/20"
            >
              <Plus size={16} /> Log Weight
            </button>
          </div>

          {entries.length === 0 ? (
            <div className="py-12 text-center">
              <Scale className="mx-auto mb-3 text-slate-600" size={36} />
              <p className="text-sm text-slate-500">No weight entries yet</p>
              <p className="mt-1 text-xs text-slate-600">Start tracking to see your progress chart</p>
            </div>
          ) : entries.length === 1 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-500">Latest: <span className="font-bold text-white">{entries[0].weight_kg} kg</span></p>
              <p className="mt-1 text-xs text-slate-600">Log at least 2 entries to see the trend</p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-baseline gap-6">
                <div>
                  <div className="text-xs text-slate-500">Current</div>
                  <div className="text-2xl font-bold text-white tabular-nums">{latestWeight?.weight_kg} kg</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Change</div>
                  <div className={`text-2xl font-bold tabular-nums flex items-center gap-1 ${weightChange < 0 ? 'text-emerald-400' : weightChange > 0 ? 'text-orange-400' : 'text-slate-400'}`}>
                    {weightChange < 0 ? <TrendingDown size={20} /> : weightChange > 0 ? <TrendingUp size={20} /> : null}
                    {weightChange > 0 ? '+' : ''}{weightChange} kg
                  </div>
                </div>
                {weightToGoal !== null && (
                  <div>
                    <div className="text-xs text-slate-500">To Goal</div>
                    <div className="text-2xl font-bold text-teal-400 tabular-nums">
                      {weightToGoal > 0 ? '+' : ''}{weightToGoal} kg
                    </div>
                  </div>
                )}
              </div>
              <div className="relative w-full overflow-hidden">
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none" className="w-full" style={{ height: chartHeight }}>
                  <defs>
                    <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a3e635" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#a3e635" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {/* Area fill */}
                  {weightPoints && (
                    <>
                      <polygon
                        points={`0,${chartHeight} ${weightPoints} ${chartWidth},${chartHeight}`}
                        fill="url(#weightGradient)"
                      />
                      <polyline
                        points={weightPoints}
                        fill="none"
                        stroke="#a3e635"
                        strokeWidth="0.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </>
                  )}
                </svg>
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-slate-600">
                <span>{entries[0]?.entry_date.slice(5)}</span>
                <span>{latestWeight?.entry_date.slice(5)}</span>
              </div>
            </>
          )}
        </div>

        {/* BMI Calculator */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6">
          <div className="mb-4 flex items-center gap-2">
            <Activity size={18} className="text-teal-400" />
            <h2 className="font-display text-sm font-semibold text-white">BMI Calculator</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-400">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value) || 170)}
                className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm font-bold text-white tabular-nums focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400">Weight (kg)</label>
              <input
                type="number"
                value={latestWeight?.weight_kg ?? ''}
                readOnly
                placeholder="Log weight first"
                className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-slate-400 focus:outline-none"
              />
            </div>
            {bmi > 0 && (
              <div className="rounded-xl bg-ink-800 p-4 text-center">
                <div className="text-3xl font-bold text-white tabular-nums">{bmi}</div>
                <div className={`text-sm font-medium ${bmiInfo.color}`}>{bmiInfo.label}</div>
              </div>
            )}
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between"><span className="text-blue-400">Underweight</span><span className="text-slate-600">&lt; 18.5</span></div>
              <div className="flex items-center justify-between"><span className="text-emerald-400">Healthy</span><span className="text-slate-600">18.5 – 24.9</span></div>
              <div className="flex items-center justify-between"><span className="text-amber-400">Overweight</span><span className="text-slate-600">25 – 29.9</span></div>
              <div className="flex items-center justify-between"><span className="text-rose-400">Obese</span><span className="text-slate-600">&ge; 30</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Calorie History */}
      <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-orange-400" />
          <h2 className="font-display text-sm font-semibold text-white">Calorie History (14 Days)</h2>
        </div>
        {calorieHistory.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading...</div>
        ) : (
          <div className="flex items-end gap-1.5" style={{ height: 180 }}>
            {calorieHistory.map((d, i) => {
              const h = (d.calories / maxCalories) * 140;
              const overGoal = d.calories > calorieGoalLine;
              return (
                <div key={i} className="group relative flex flex-1 flex-col items-center justify-end">
                  <div className="absolute -top-8 hidden whitespace-nowrap rounded-md bg-ink-700 px-2 py-1 text-[10px] text-white group-hover:block z-10">
                    {d.calories} kcal · {d.date.slice(5)}
                  </div>
                  <div
                    className={`w-full rounded-t transition-all duration-500 ${
                      overGoal ? 'bg-orange-400/60' : 'bg-lime-400/60'
                    } hover:brightness-125`}
                    style={{ height: Math.max(h, 2) }}
                  />
                  {i % 2 === 0 && (
                    <div className="mt-1.5 text-[9px] text-slate-600">{d.date.slice(5)}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <div className="mt-3 flex items-center justify-between border-t border-ink-800 pt-3">
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5"><div className="h-2.5 w-2.5 rounded bg-lime-400/60" /><span className="text-slate-500">Under goal</span></div>
            <div className="flex items-center gap-1.5"><div className="h-2.5 w-2.5 rounded bg-orange-400/60" /><span className="text-slate-500">Over goal</span></div>
          </div>
          <div className="text-xs text-slate-500">Goal: <span className="font-bold text-white">{calorieGoalLine.toLocaleString()}</span> kcal</div>
        </div>
      </div>

      {/* Goals Settings */}
      <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target size={18} className="text-lime-400" />
            <h2 className="font-display text-sm font-semibold text-white">Daily Goals</h2>
          </div>
          {!editGoals ? (
            <button
              onClick={() => setEditGoals(true)}
              className="rounded-lg bg-ink-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-ink-600"
            >
              Edit Goals
            </button>
          ) : (
            <button
              onClick={handleSaveGoals}
              className="flex items-center gap-1.5 rounded-lg bg-lime-400 px-3 py-2 text-sm font-bold text-ink-950 transition hover:bg-lime-500"
            >
              <Save size={14} /> Save
            </button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <GoalField label="Calories" value={editGoals ? goalForm.calories : targets?.calorie_goal ?? 2200} unit="kcal" color="text-orange-400" editable={editGoals} onChange={(v) => setGoalForm({ ...goalForm, calories: v })} />
          <GoalField label="Protein" value={editGoals ? goalForm.protein : targets?.protein_goal_g ?? 150} unit="g" color="text-lime-400" editable={editGoals} onChange={(v) => setGoalForm({ ...goalForm, protein: v })} />
          <GoalField label="Carbs" value={editGoals ? goalForm.carbs : targets?.carbs_goal_g ?? 250} unit="g" color="text-teal-400" editable={editGoals} onChange={(v) => setGoalForm({ ...goalForm, carbs: v })} />
          <GoalField label="Fat" value={editGoals ? goalForm.fat : targets?.fat_goal_g ?? 70} unit="g" color="text-orange-400" editable={editGoals} onChange={(v) => setGoalForm({ ...goalForm, fat: v })} />
          <GoalField label="Target Wt" value={editGoals ? (goalForm.targetWeight ? parseFloat(goalForm.targetWeight) : 0) : targets?.target_weight_kg ?? 0} unit="kg" color="text-teal-400" editable={editGoals} onChange={(v) => setGoalForm({ ...goalForm, targetWeight: v.toString() })} />
        </div>
      </div>

      {/* Add Weight Modal */}
      {showAddWeight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-fade-in" onClick={() => setShowAddWeight(false)}>
          <div className="w-full max-w-sm rounded-2xl border border-ink-700 bg-ink-900 p-6 shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 font-display text-base font-semibold text-white">Log Your Weight</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-400">Date</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400">Weight (kg)</label>
                <input
                  autoFocus
                  type="number"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  placeholder="e.g. 75.5"
                  step="0.1"
                  className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm font-bold text-white tabular-nums focus:border-lime-400 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowAddWeight(false)}
                className="flex-1 rounded-xl border border-ink-700 py-3 text-sm font-medium text-slate-400 transition hover:bg-ink-800"
              >
                Cancel
              </button>
              <button
                onClick={handleAddWeight}
                disabled={!newWeight}
                className="flex-1 rounded-xl bg-lime-400 py-3 text-sm font-bold text-ink-950 transition hover:bg-lime-500 disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GoalField({
  label,
  value,
  unit,
  color,
  editable,
  onChange,
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
  editable: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-xl bg-ink-800 p-4">
      <div className="text-xs text-slate-500">{label}</div>
      {editable ? (
        <input
          type="number"
          value={value || ''}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="mt-1 w-full bg-transparent text-xl font-bold text-white tabular-nums focus:outline-none"
        />
      ) : (
        <div className={`mt-1 text-xl font-bold tabular-nums ${color}`}>{value}<span className="text-sm text-slate-600"> {unit}</span></div>
      )}
    </div>
  );
}
