import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, X, Trash2, Utensils, Coffee, Sun, Moon, Cookie } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useFoodLogs } from '@/hooks/useFoodLogs';
import { useDailyTargets } from '@/hooks/useDailyTargets';
import type { Food, MealType, FoodLog } from '@/lib/types';
import { calculateMacros, groupByMeal, mealLabel, round, formatDate } from '@/lib/utils';

interface FoodDiaryProps {
  date: Date;
}

const mealIcons: Record<MealType, typeof Coffee> = {
  breakfast: Coffee,
  lunch: Sun,
  dinner: Moon,
  snack: Cookie,
};

const mealColors: Record<MealType, string> = {
  breakfast: 'text-amber-400 bg-amber-400/10',
  lunch: 'text-teal-400 bg-teal-400/10',
  dinner: 'text-indigo-400 bg-indigo-400/10',
  snack: 'text-orange-400 bg-orange-400/10',
};

export function FoodDiary({ date }: FoodDiaryProps) {
  const { logs, loading, reload } = useFoodLogs(date);
  const { targets } = useDailyTargets();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState<MealType>('breakfast');

  const grouped = useMemo(() => groupByMeal(logs), [logs]);
  const totals = useMemo(() => calculateMacros(logs), [logs]);

  const calorieGoal = targets?.calorie_goal ?? 2200;

  const openModal = (meal: MealType) => {
    setActiveMeal(meal);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('food_logs').delete().eq('id', id);
    reload();
  };

  const mealTotals = (mealLogs: FoodLog[]) => calculateMacros(mealLogs);

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-slate-500">Loading food diary...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-800 bg-ink-900 p-5">
        <div>
          <div className="text-xs text-slate-500">Total Today</div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {Math.round(totals.calories).toLocaleString()} <span className="text-base text-slate-500">/ {calorieGoal.toLocaleString()} kcal</span>
          </div>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <div className="text-xs text-slate-500">Protein</div>
            <div className="text-sm font-bold text-lime-400 tabular-nums">{round(totals.protein)}g</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-slate-500">Carbs</div>
            <div className="text-sm font-bold text-teal-400 tabular-nums">{round(totals.carbs)}g</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-slate-500">Fat</div>
            <div className="text-sm font-bold text-orange-400 tabular-nums">{round(totals.fat)}g</div>
          </div>
        </div>
      </div>

      {/* Meal sections */}
      <div className="space-y-4">
        {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((meal) => {
          const Icon = mealIcons[meal];
          const mealLogs = grouped[meal];
          const mt = mealTotals(mealLogs);
          return (
            <div key={meal} className="rounded-2xl border border-ink-800 bg-ink-900 overflow-hidden">
              <div className="flex items-center justify-between border-b border-ink-800 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${mealColors[meal]}`}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-white">{mealLabel(meal)}</h3>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {Math.round(mt.calories)} kcal · {round(mt.protein)}p · {round(mt.carbs)}c · {round(mt.fat)}f
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => openModal(meal)}
                  className="flex items-center gap-1.5 rounded-lg bg-ink-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-ink-600 hover:text-white"
                >
                  <Plus size={16} /> Add Food
                </button>
              </div>
              {mealLogs.length === 0 ? (
                <div className="px-5 py-6 text-center text-sm text-slate-600">
                  No items logged for {mealLabel(meal).toLowerCase()}
                </div>
              ) : (
                <div className="divide-y divide-ink-800">
                  {mealLogs.map((log) => (
                    <div key={log.id} className="group flex items-center justify-between px-5 py-3 transition hover:bg-ink-800/50">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white">{log.food_name}</div>
                        <div className="text-xs text-slate-500 tabular-nums">
                          {log.quantity}× {log.serving_size} · {round(log.protein_g * log.quantity)}p · {round(log.carbs_g * log.quantity)}c · {round(log.fat_g * log.quantity)}f
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-white tabular-nums">
                          {Math.round(log.calories_per_serving * log.quantity)} kcal
                        </span>
                        <button
                          onClick={() => handleDelete(log.id)}
                          className="text-slate-600 opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <AddFoodModal
          meal={activeMeal}
          date={date}
          onClose={() => setModalOpen(false)}
          onAdded={() => {
            reload();
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

interface AddFoodModalProps {
  meal: MealType;
  date: Date;
  onClose: () => void;
  onAdded: () => void;
}

function AddFoodModal({ meal, date, onClose, onAdded }: AddFoodModalProps) {
  const [foods, setFoods] = useState<Food[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [custom, setCustom] = useState({ name: '', calories: 0, protein: 0, carbs: 0, fat: 0, serving: '1 serving' });

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('foods').select('*').order('name');
      setFoods(data ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return foods;
    const q = search.toLowerCase();
    return foods.filter((f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q));
  }, [foods, search]);

  const categories = useMemo(() => {
    const cats = new Set(foods.map((f) => f.category));
    return Array.from(cats).sort();
  }, [foods]);

  const handleSelect = (food: Food) => {
    setSelected(food);
    setSearch('');
    setQuantity(1);
  };

  const handleSave = async () => {
    if (!selected || quantity <= 0) return;
    setSaving(true);
    await supabase.from('food_logs').insert({
      food_id: selected.id,
      log_date: formatDate(date),
      meal,
      quantity,
      food_name: selected.name,
      calories_per_serving: selected.calories_per_serving,
      protein_g: selected.protein_g,
      carbs_g: selected.carbs_g,
      fat_g: selected.fat_g,
      serving_size: selected.serving_size,
    });
    setSaving(false);
    onAdded();
  };

  const handleSaveCustom = async () => {
    if (!custom.name.trim() || custom.calories <= 0) return;
    setSaving(true);
    const { data: foodData } = await supabase.from('foods').insert({
      name: custom.name,
      category: 'Custom',
      calories_per_serving: custom.calories,
      protein_g: custom.protein,
      carbs_g: custom.carbs,
      fat_g: custom.fat,
      serving_size: custom.serving,
    }).select().single();
    if (foodData) {
      await supabase.from('food_logs').insert({
        food_id: foodData.id,
        log_date: formatDate(date),
        meal,
        quantity: 1,
        food_name: foodData.name,
        calories_per_serving: foodData.calories_per_serving,
        protein_g: foodData.protein_g,
        carbs_g: foodData.carbs_g,
        fat_g: foodData.fat_g,
        serving_size: foodData.serving_size,
      });
    }
    setSaving(false);
    onAdded();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 animate-fade-in" onClick={onClose}>
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Utensils size={18} className="text-lime-400" />
            <h3 className="font-display text-base font-semibold text-white">
              Add to {mealLabel(meal)}
            </h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-ink-700 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {selected ? (
          /* Quantity step */
          <div className="p-5">
            <button
              onClick={() => setSelected(null)}
              className="mb-4 text-xs text-slate-400 transition hover:text-lime-400"
            >
              ← Back to search
            </button>
            <div className="rounded-xl bg-ink-800 p-4">
              <div className="text-lg font-semibold text-white">{selected.name}</div>
              <div className="mt-1 text-xs text-slate-500">{selected.category} · {selected.serving_size}</div>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-lg bg-ink-700 p-2">
                  <div className="text-xs text-slate-500">Cal</div>
                  <div className="text-sm font-bold text-white">{selected.calories_per_serving}</div>
                </div>
                <div className="rounded-lg bg-ink-700 p-2">
                  <div className="text-xs text-slate-500">Prot</div>
                  <div className="text-sm font-bold text-lime-400">{selected.protein_g}g</div>
                </div>
                <div className="rounded-lg bg-ink-700 p-2">
                  <div className="text-xs text-slate-500">Carb</div>
                  <div className="text-sm font-bold text-teal-400">{selected.carbs_g}g</div>
                </div>
                <div className="rounded-lg bg-ink-700 p-2">
                  <div className="text-xs text-slate-500">Fat</div>
                  <div className="text-sm font-bold text-orange-400">{selected.fat_g}g</div>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label className="text-xs font-medium text-slate-400">Quantity (servings)</label>
              <div className="mt-1.5 flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(0.25, quantity - 0.25))}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-700 text-white transition hover:bg-ink-600"
                >
                  −
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(0.25, parseFloat(e.target.value) || 0.25))}
                  step="0.25"
                  min="0.25"
                  className="h-10 w-20 rounded-lg border border-ink-700 bg-ink-800 text-center text-lg font-bold text-white tabular-nums focus:border-lime-400 focus:outline-none"
                />
                <button
                  onClick={() => setQuantity(quantity + 0.25)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-700 text-white transition hover:bg-ink-600"
                >
                  +
                </button>
                <div className="ml-auto text-right">
                  <div className="text-xs text-slate-500">Total</div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {Math.round(selected.calories_per_serving * quantity)} kcal
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="mt-5 w-full rounded-xl bg-lime-400 py-3 text-sm font-bold text-ink-950 transition hover:bg-lime-500 disabled:opacity-50"
            >
              {saving ? 'Adding...' : `Add to ${mealLabel(meal)}`}
            </button>
          </div>
        ) : showCustom ? (
          /* Custom food form */
          <div className="p-5">
            <button
              onClick={() => setShowCustom(false)}
              className="mb-4 text-xs text-slate-400 transition hover:text-lime-400"
            >
              ← Back to food list
            </button>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-400">Food Name</label>
                <input
                  type="text"
                  value={custom.name}
                  onChange={(e) => setCustom({ ...custom, name: e.target.value })}
                  placeholder="e.g. Homemade Smoothie"
                  className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:border-lime-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-400">Calories</label>
                  <input
                    type="number"
                    value={custom.calories || ''}
                    onChange={(e) => setCustom({ ...custom, calories: parseInt(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400">Serving Size</label>
                  <input
                    type="text"
                    value={custom.serving}
                    onChange={(e) => setCustom({ ...custom, serving: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-400">Protein (g)</label>
                  <input
                    type="number"
                    value={custom.protein || ''}
                    onChange={(e) => setCustom({ ...custom, protein: parseFloat(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400">Carbs (g)</label>
                  <input
                    type="number"
                    value={custom.carbs || ''}
                    onChange={(e) => setCustom({ ...custom, carbs: parseFloat(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400">Fat (g)</label>
                  <input
                    type="number"
                    value={custom.fat || ''}
                    onChange={(e) => setCustom({ ...custom, fat: parseFloat(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-lg border border-ink-700 bg-ink-800 px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <button
              onClick={handleSaveCustom}
              disabled={saving || !custom.name.trim()}
              className="mt-5 w-full rounded-xl bg-lime-400 py-3 text-sm font-bold text-ink-950 transition hover:bg-lime-500 disabled:opacity-50"
            >
              {saving ? 'Adding...' : 'Save & Add to Diary'}
            </button>
          </div>
        ) : (
          /* Search + list */
          <div className="p-5">
            <div className="relative mb-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search foods..."
                className="w-full rounded-lg border border-ink-700 bg-ink-800 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-600 focus:border-lime-400 focus:outline-none"
              />
            </div>
            <div className="max-h-[340px] space-y-1 overflow-y-auto">
              {loading ? (
                <div className="py-8 text-center text-sm text-slate-500">Loading foods...</div>
              ) : filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">No foods found</div>
              ) : (
                categories.map((cat) => {
                  const catFoods = filtered.filter((f) => f.category === cat);
                  if (catFoods.length === 0) return null;
                  return (
                    <div key={cat}>
                      <div className="sticky top-0 bg-ink-900 px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                        {cat}
                      </div>
                      {catFoods.map((food) => (
                        <button
                          key={food.id}
                          onClick={() => handleSelect(food)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition hover:bg-ink-800"
                        >
                          <div>
                            <div className="text-sm font-medium text-white">{food.name}</div>
                            <div className="text-xs text-slate-500">{food.serving_size} · {food.calories_per_serving} kcal</div>
                          </div>
                          <Plus size={16} className="text-slate-600" />
                        </button>
                      ))}
                    </div>
                  );
                })
              )}
            </div>
            <button
              onClick={() => setShowCustom(true)}
              className="mt-3 w-full rounded-lg border border-dashed border-ink-600 py-2.5 text-sm font-medium text-slate-400 transition hover:border-lime-400 hover:text-lime-400"
            >
              + Create custom food
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
