import { useMemo } from 'react';
import { Flame, Beef, Wheat, Droplet, Dumbbell, Scale, Target, ArrowRight } from 'lucide-react';
import { CalorieRing } from '@/components/CalorieRing';
import { MacroBar } from '@/components/MacroBar';
import { useFoodLogs } from '@/hooks/useFoodLogs';
import { useWorkoutLogs } from '@/hooks/useWorkoutLogs';
import { useWeightEntries } from '@/hooks/useWeightEntries';
import { useDailyTargets } from '@/hooks/useDailyTargets';
import { calculateMacros, round } from '@/lib/utils';

interface DashboardProps {
  date: Date;
  onNavigate: (page: 'food' | 'workouts' | 'progress') => void;
}

export function Dashboard({ date, onNavigate }: DashboardProps) {
  const { logs: foodLogs } = useFoodLogs(date);
  const { logs: workoutLogs } = useWorkoutLogs(date);
  const { entries } = useWeightEntries();
  const { targets } = useDailyTargets();

  const macros = useMemo(() => calculateMacros(foodLogs), [foodLogs]);
  const latestWeight = entries.length > 0 ? entries[entries.length - 1] : null;
  const workoutCount = workoutLogs.length;
  const totalExercises = workoutLogs.length;

  const calorieGoal = targets?.calorie_goal ?? 2200;
  const proteinGoal = targets?.protein_goal_g ?? 150;
  const carbsGoal = targets?.carbs_goal_g ?? 250;
  const fatGoal = targets?.fat_goal_g ?? 70;

  const stats = [
    {
      label: 'Workouts Today',
      value: workoutCount.toString(),
      sub: workoutCount > 0 ? `${totalExercises} exercise${totalExercises !== 1 ? 's' : ''}` : 'Rest day',
      icon: Dumbbell,
      color: 'text-teal-400',
      bg: 'bg-teal-400/10',
      onClick: () => onNavigate('workouts'),
    },
    {
      label: 'Current Weight',
      value: latestWeight ? `${latestWeight.weight_kg} kg` : '—',
      sub: latestWeight
        ? new Date(latestWeight.entry_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : 'No data',
      icon: Scale,
      color: 'text-lime-400',
      bg: 'bg-lime-400/10',
      onClick: () => onNavigate('progress'),
    },
    {
      label: 'Calorie Goal',
      value: calorieGoal.toLocaleString(),
      sub: 'kcal / day',
      icon: Target,
      color: 'text-orange-400',
      bg: 'bg-orange-400/10',
      onClick: () => onNavigate('food'),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top section: calorie ring + macros */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calorie Ring Card */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6 lg:col-span-1">
          <div className="mb-4 flex items-center gap-2">
            <Flame size={18} className="text-orange-400" />
            <h2 className="font-display text-sm font-semibold text-white">Calories Today</h2>
          </div>
          <div className="flex flex-col items-center">
            <CalorieRing consumed={macros.calories} goal={calorieGoal} />
            <div className="mt-6 grid w-full grid-cols-2 gap-3">
              <div className="rounded-xl bg-ink-800 p-3 text-center">
                <div className="text-xs text-slate-500">Consumed</div>
                <div className="text-lg font-bold text-white tabular-nums">
                  {Math.round(macros.calories).toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-ink-800 p-3 text-center">
                <div className="text-xs text-slate-500">Burned (est.)</div>
                <div className="text-lg font-bold text-teal-400 tabular-nums">
                  {workoutLogs.reduce((sum, w) => sum + w.duration_minutes * 8, 0)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Macros Card */}
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Beef size={18} className="text-lime-400" />
              <h2 className="font-display text-sm font-semibold text-white">Macro Breakdown</h2>
            </div>
            <button
              onClick={() => onNavigate('food')}
              className="flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-lime-400"
            >
              View Food Diary <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-lime-400" />
                <span className="text-sm font-medium text-slate-300">Protein</span>
              </div>
              <MacroBar label="Protein" value={macros.protein} goal={proteinGoal} color="bg-lime-400" />
              <div className="text-xs text-slate-500">{round(macros.protein)}g consumed</div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Wheat size={14} className="text-teal-400" />
                <span className="text-sm font-medium text-slate-300">Carbs</span>
              </div>
              <MacroBar label="Carbs" value={macros.carbs} goal={carbsGoal} color="bg-teal-400" />
              <div className="text-xs text-slate-500">{round(macros.carbs)}g consumed</div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Droplet size={14} className="text-orange-400" />
                <span className="text-sm font-medium text-slate-300">Fat</span>
              </div>
              <MacroBar label="Fat" value={macros.fat} goal={fatGoal} color="bg-orange-400" />
              <div className="text-xs text-slate-500">{round(macros.fat)}g consumed</div>
            </div>
          </div>
          <div className="mt-6 border-t border-ink-800 pt-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xs text-slate-500">Protein %</div>
                <div className="text-lg font-bold text-lime-400 tabular-nums">
                  {macros.calories > 0 ? Math.round((macros.protein * 4 / macros.calories) * 100) : 0}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Carbs %</div>
                <div className="text-lg font-bold text-teal-400 tabular-nums">
                  {macros.calories > 0 ? Math.round((macros.carbs * 4 / macros.calories) * 100) : 0}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Fat %</div>
                <div className="text-lg font-bold text-orange-400 tabular-nums">
                  {macros.calories > 0 ? Math.round((macros.fat * 9 / macros.calories) * 100) : 0}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              onClick={stat.onClick}
              className="group flex items-center gap-4 rounded-2xl border border-ink-800 bg-ink-900 p-5 text-left transition hover:border-ink-700 hover:bg-ink-800"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}>
                <Icon size={22} className={stat.color} />
              </div>
              <div className="flex-1">
                <div className="text-xs text-slate-500">{stat.label}</div>
                <div className="text-xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-slate-500">{stat.sub}</div>
              </div>
              <ArrowRight size={18} className="text-slate-600 transition group-hover:text-slate-400" />
            </button>
          );
        })}
      </div>

      {/* Recent meals list */}
      <div className="rounded-2xl border border-ink-800 bg-ink-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-white">Today's Meals</h2>
          <button
            onClick={() => onNavigate('food')}
            className="text-xs font-medium text-slate-400 transition hover:text-lime-400"
          >
            Manage food →
          </button>
        </div>
        {foodLogs.length === 0 ? (
          <div className="py-8 text-center">
            <Utensils className="mx-auto mb-2 text-slate-600" size={32} />
            <p className="text-sm text-slate-500">No food logged yet today</p>
            <button
              onClick={() => onNavigate('food')}
              className="mt-3 rounded-lg bg-lime-400 px-4 py-2 text-sm font-medium text-ink-950 transition hover:bg-lime-500"
            >
              Add your first meal
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {foodLogs.slice(-5).reverse().map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl bg-ink-800 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-700">
                    <Flame size={14} className="text-orange-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{log.food_name}</div>
                    <div className="text-xs text-slate-500 capitalize">{log.meal} · {log.quantity}× {log.serving_size}</div>
                  </div>
                </div>
                <div className="text-sm font-semibold text-white tabular-nums">
                  {Math.round(log.calories_per_serving * log.quantity)} kcal
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Utensils({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 2v7c0 1.1.9 2 2 2h0a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );
}
